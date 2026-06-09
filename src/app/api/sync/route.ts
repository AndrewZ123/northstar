import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/db';
import { plaidProvider } from '@/lib/plaid/sync';
import { isPlaidConfigured } from '@/lib/plaid/client';

/**
 * Manual sync trigger.
 * Syncs all active Plaid connections for the authenticated user.
 */
export async function POST() {
  try {
    const session = await getServerSession(authOptions);
    const userId = (session?.user as any)?.id;
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!isPlaidConfigured()) {
      return NextResponse.json(
        { error: 'Plaid is not configured' },
        { status: 503 }
      );
    }

    const connections = await prisma.providerConnection.findMany({
      where: {
        userId,
        provider: 'plaid',
        status: { not: 'disconnected' },
        accessToken: { not: null },
      },
    });

    const results = [];

    for (const connection of connections) {
      try {
        let hasMore = true;
        let cursor = connection.cursor || undefined;

        while (hasMore) {
          const syncResult = await plaidProvider.syncTransactions(
            connection.accessToken!,
            cursor
          );

          // Upsert added transactions
          for (const tx of syncResult.added) {
            await upsertTransaction(tx, userId, connection);
          }

          // Update modified transactions
          for (const tx of syncResult.modified) {
            await upsertTransaction(tx, userId, connection);
          }

          // Remove deleted transactions
          if (syncResult.removed.length > 0) {
            await prisma.transaction.updateMany({
              where: {
                providerTransactionId: { in: syncResult.removed },
                account: { userId },
              },
              data: { isExcluded: true },
            });
          }

          cursor = syncResult.nextCursor;
          hasMore = syncResult.hasMore;
        }

        // Update cursor
        await prisma.providerConnection.update({
          where: { id: connection.id },
          data: {
            cursor: cursor || null,
            status: 'active',
            lastSyncedAt: new Date(),
          },
        });

        results.push({ connectionId: connection.id, status: 'success' });
      } catch (error) {
        console.error(`[Sync] Error for connection ${connection.id}:`, error);
        results.push({
          connectionId: connection.id,
          status: 'error',
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    }

    // Update account balances
    for (const connection of connections) {
      try {
        const providerAccounts = await plaidProvider.getAccounts(connection.accessToken!);
        for (const acc of providerAccounts) {
          await prisma.account.updateMany({
            where: {
              providerConnectionId: connection.id,
              providerAccountId: acc.providerAccountId,
            },
            data: {
              balance: acc.balance,
              availableBalance: acc.available,
            },
          });
        }
      } catch (error) {
        console.error(`[Sync] Balance update error for ${connection.id}:`, error);
      }
    }

    return NextResponse.json({ results });
  } catch (error) {
    console.error('[Sync] Error:', error);
    return NextResponse.json({ error: 'Sync failed' }, { status: 500 });
  }
}

async function upsertTransaction(
  tx: {
    providerTransactionId: string;
    providerAccountId: string;
    name: string;
    merchantName?: string;
    amount: number;
    date: Date;
    pending: boolean;
    category?: string;
    categoryPersonal?: string;
    currency: string;
  },
  userId: string,
  _connection: { id: string }
): Promise<void> {
  // Find the account
  const account = await prisma.account.findFirst({
    where: { providerAccountId: tx.providerAccountId, userId },
  });

  if (!account) return;

  // Check for duplicate
  const existing = await prisma.transaction.findFirst({
    where: { providerTransactionId: tx.providerTransactionId },
  });

  const data = {
    accountId: account.id,
    providerTransactionId: tx.providerTransactionId,
    name: tx.name,
    merchantName: tx.merchantName || null,
    amount: BigInt(tx.amount),
    date: tx.date,
    pending: tx.pending,
    categoryGuess: tx.categoryPersonal || tx.category || null,
    currency: tx.currency,
  };

  if (existing) {
    await prisma.transaction.update({
      where: { id: existing.id },
      data,
    });
  } else {
    await prisma.transaction.create({ data });
  }
}