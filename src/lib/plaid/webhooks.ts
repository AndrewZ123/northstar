import prisma from '@/lib/db';
import { plaidProvider } from './sync';

/**
 * Handle incoming Plaid webhooks.
 * Verifies webhook type and dispatches to appropriate handler.
 */
export async function handlePlaidWebhook(payload: {
  webhook_type: string;
  webhook_code: string;
  item_id: string;
  environment: string;
  [key: string]: unknown;
}): Promise<void> {
  const { webhook_type, webhook_code, item_id } = payload;

  // Find the provider connection by Plaid item_id
  const connection = await prisma.providerConnection.findFirst({
    where: {
      itemId: item_id,
      provider: 'plaid',
    },
  });

  if (!connection) {
    console.warn(`[Plaid Webhook] No connection found for item_id: ${item_id}`);
    return;
  }

  switch (webhook_type) {
    case 'TRANSACTIONS':
      await handleTransactionWebhook(webhook_code, connection.id, payload);
      break;
    case 'ITEM':
      await handleItemWebhook(webhook_code, connection.id, payload);
      break;
    default:
      console.log(`[Plaid Webhook] Unhandled type: ${webhook_type}`);
  }
}

async function handleTransactionWebhook(
  code: string,
  connectionId: string,
  payload: Record<string, unknown>
): Promise<void> {
  switch (code) {
    case 'INITIAL_UPDATE':
    case 'HISTORICAL_UPDATE':
    case 'DEFAULT_UPDATE':
    case 'TRANSACTIONS_REMOVED':
      // Trigger a sync — the sync worker will pick up from the last cursor
      console.log(
        `[Plaid Webhook] Transaction update (${code}) for connection ${connectionId}`
      );
      await markConnectionForSync(connectionId);
      break;
    default:
      console.log(`[Plaid Webhook] Unhandled transaction code: ${code}`);
  }
}

async function handleItemWebhook(
  code: string,
  connectionId: string,
  payload: Record<string, unknown>
): Promise<void> {
  switch (code) {
    case 'ERROR':
      await prisma.providerConnection.update({
        where: { id: connectionId },
        data: {
          status: 'ERROR',
          errorCode: (payload.error as { error_code: string })?.error_code || 'UNKNOWN',
          updatedAt: new Date(),
        },
      });
      break;
    case 'LOGIN_REVALIDATED':
      await prisma.providerConnection.update({
        where: { id: connectionId },
        data: {
          status: 'ACTIVE',
          errorCode: null,
          updatedAt: new Date(),
        },
      });
      break;
    case 'WEBHOOK_UPDATE_ACKNOWLEDGED':
      console.log(`[Plaid Webhook] Webhook update acknowledged for ${connectionId}`);
      break;
    default:
      console.log(`[Plaid Webhook] Unhandled item code: ${code}`);
  }
}

async function markConnectionForSync(connectionId: string): Promise<void> {
  await prisma.providerConnection.update({
    where: { id: connectionId },
    data: {
      status: 'SYNCING',
      updatedAt: new Date(),
    },
  });
  // In production, this would enqueue a sync job.
  // For now, the sync worker polls for connections with status SYNCING.
}