/**
 * Provider Interface — Abstract contract for bank data providers.
 * Plaid is the first implementation. Additional providers can be added later
 * by implementing this interface.
 */

export interface ProviderAccount {
  providerAccountId: string;
  name: string;
  officialName?: string;
  type: string;
  subtype?: string;
  balance: number; // cents
  available?: number; // cents
  currency: string;
}

export interface ProviderTransaction {
  providerTransactionId: string;
  providerAccountId: string;
  name: string;
  merchantName?: string;
  amount: number; // cents (positive = expense, negative = income)
  date: Date;
  pending: boolean;
  category?: string;
  categoryPersonal?: string;
  currency: string;
}

export interface ProviderConnectionStatus {
  connected: boolean;
  errorCode?: string;
  errorReason?: string;
  lastSync?: Date;
  institutionName?: string;
}

export interface IProvider {
  /** Generate a link token for the frontend to open Plaid Link */
  createLinkToken(userId: string): Promise<string>;

  /** Exchange public token for access token after Link flow */
  exchangePublicToken(publicToken: string): Promise<{
    accessToken: string;
    itemId: string;
  }>;

  /** Fetch all accounts for a connected item */
  getAccounts(accessToken: string): Promise<ProviderAccount[]>;

  /** Sync transactions (initial backfill or incremental) */
  syncTransactions(
    accessToken: string,
    cursor?: string
  ): Promise<{
    added: ProviderTransaction[];
    modified: ProviderTransaction[];
    removed: string[]; // provider transaction IDs
    nextCursor?: string;
    hasMore: boolean;
  }>;

  /** Check connection/item status */
  getItemStatus(accessToken: string): Promise<ProviderConnectionStatus>;

  /** Create a new link token for reconnection (update mode) */
  createUpdateToken(accessToken: string): Promise<string>;

  /** Remove an item/connection */
  removeItem(accessToken: string): Promise<void>;
}