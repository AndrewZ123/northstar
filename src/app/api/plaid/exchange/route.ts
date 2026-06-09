import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { plaidProvider } from '@/lib/plaid/sync';
import { isPlaidConfigured } from '@/lib/plaid/client';
import prisma from '@/lib/db';

export async function POST(request: Request) {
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

    const body = await request.json();
    const { publicToken, institutionId, institutionName } = body;

    if (!publicToken) {
      return NextResponse.json({ error: 'Missing public_token' }, { status: 400 });
    }

    // Exchange public token for access token
    const { accessToken, itemId } = await plaidProvider.exchangePublicToken(publicToken);

    // Get accounts from Plaid
    const providerAccounts = await plaidProvider.getAccounts(accessToken);

    // Find or create institution
    let institution = await prisma.institution.findFirst({
      where: { institutionId: institutionId, userId },
    });

    if (!institution) {
      institution = await prisma.institution.create({
        data: {
          userId,
          name: institutionName || 'Unknown Institution',
          institutionId: institutionId || itemId,
        },
      });
    }

    // Create provider connection
    const connection = await prisma.providerConnection.create({
      data: {
        userId,
        institutionId: institution.id,
        provider: 'plaid',
        itemId: itemId,
        accessToken, // In production, encrypt this at rest
        status: 'active',
        cursor: null,
        products: ['transactions'],
      },
    });

    // Create accounts
    const accounts = await Promise.all(
      providerAccounts.map((acc: any) =>
        prisma.account.create({
          data: {
            userId,
            institutionId: institution!.id,
            providerConnectionId: connection.id,
            providerAccountId: acc.providerAccountId,
            name: acc.name,
            type: mapAccountType(acc.type, acc.subtype),
            subtype: acc.subtype || 'other',
            balance: acc.balance ?? BigInt(0),
            availableBalance: acc.available ?? null,
            currency: acc.currency || 'USD',
          },
        })
      )
    );

    // Log the action
    await prisma.auditLog.create({
      data: {
        userId,
        action: 'PLAID_CONNECTION_CREATED',
        entity: 'ProviderConnection',
        entityId: connection.id,
        details: {
          institutionName: institution.name,
          accountCount: accounts.length,
        },
      },
    });

    return NextResponse.json({
      connectionId: connection.id,
      accounts: accounts.map((a) => ({
        id: a.id,
        name: a.name,
        type: a.type,
        balance: a.balance,
      })),
    });
  } catch (error) {
    console.error('[Plaid] Error exchanging token:', error);
    return NextResponse.json(
      { error: 'Failed to exchange token' },
      { status: 500 }
    );
  }
}

function mapAccountType(type: string, subtype?: string): string {
  const t = type.toLowerCase();
  if (t === 'depository') return 'checking';
  if (t === 'credit') return 'credit_card';
  if (t === 'loan') return 'loan';
  if (t === 'investment') return 'investment';
  if (subtype?.includes('savings')) return 'savings';
  return 'other';
}