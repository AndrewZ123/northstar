import { NextResponse } from 'next/server';
import { handlePlaidWebhook } from '@/lib/plaid/webhooks';

/**
 * Plaid Webhook endpoint.
 * Receives webhook notifications from Plaid for transaction updates,
 * item errors, and other events.
 *
 * In production, verify the webhook signature using Plaid's verification.
 */
export async function POST(request: Request) {
  try {
    const payload = await request.json();

    // Basic validation
    if (!payload.webhook_type || !payload.webhook_code || !payload.item_id) {
      return NextResponse.json(
        { error: 'Invalid webhook payload' },
        { status: 400 }
      );
    }

    // Process asynchronously — return 200 quickly so Plaid doesn't retry
    handlePlaidWebhook(payload).catch((err) => {
      console.error('[Plaid Webhook] Background processing error:', err);
    });

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('[Plaid Webhook] Error:', error);
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    );
  }
}