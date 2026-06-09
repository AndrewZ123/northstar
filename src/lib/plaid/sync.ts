import {
  Products,
  CountryCode,
  LinkTokenCreateRequest,
  TransactionsSyncRequest,
  ItemGetRequest,
  AccountsGetRequest,
  ItemPublicTokenExchangeRequest,
  ItemRemoveRequest,
  LinkTokenCreateRequestUser,
  Transaction,
} from 'plaid';
import { plaidClient, isPlaidConfigured } from './client';
import { IProvider, ProviderAccount, ProviderTransaction, ProviderConnectionStatus } from './provider.interface';

/**
 * Plaid provider implementation of IProvider.
 * Handles all Plaid API interactions.
 */
export class PlaidProvider implements IProvider {
  async createLinkToken(userId: string): Promise<string> {
    if (!isPlaidConfigured()) throw new Error('Plaid is not configured');

    const request: LinkTokenCreateRequest = {
      user: { client_user_id: userId } as LinkTokenCreateRequestUser,
      client_name: 'Northstar',
      products: ['transactions'] as Products[],
      country_codes: ['US'] as CountryCode[],
      language: 'en',
      transactions: {
        days_requested: 730, // 24 months backfill
      },
    };

    const response = await plaidClient.linkTokenCreate(request);
    return response.data.link_token;
  }

  async exchangePublicToken(publicToken: string): Promise<{
    accessToken: string;
    itemId: string;
  }> {
    const request: ItemPublicTokenExchangeRequest = {
      public_token: publicToken,
    };

    const response = await plaidClient.itemPublicTokenExchange(request);
    return {
      accessToken: response.data.access_token,
      itemId: response.data.item_id,
    };
  }

  async getAccounts(accessToken: string): Promise<ProviderAccount[]> {
    const request: AccountsGetRequest = { access_token: accessToken };
    const response = await plaidClient.accountsGet(request);

    return response.data.accounts.map((account) => ({
      providerAccountId: account.account_id,
      name: account.name,
      officialName: account.official_name || undefined,
      type: account.type,
      subtype: account.subtype || undefined,
      balance: Math.round((account.balances.current || 0) * 100),
      available: account.balances.available
        ? Math.round(account.balances.available * 100)
        : undefined,
      currency: account.balances.iso_currency_code || 'USD',
    }));
  }

  async syncTransactions(
    accessToken: string,
    cursor?: string
  ): Promise<{
    added: ProviderTransaction[];
    modified: ProviderTransaction[];
    removed: string[];
    nextCursor?: string;
    hasMore: boolean;
  }> {
    const request: TransactionsSyncRequest = {
      access_token: accessToken,
      cursor: cursor || '',
    };

    const response = await plaidClient.transactionsSync(request);

    const mapTransaction = (tx: Transaction): ProviderTransaction => ({
      providerTransactionId: tx.transaction_id,
      providerAccountId: tx.account_id,
      name: tx.name,
      merchantName: tx.merchant_name ?? undefined,
      amount: Math.round(tx.amount * 100),
      date: new Date(tx.date),
      pending: tx.pending,
      category: tx.personal_finance_category?.primary || undefined,
      categoryPersonal: tx.personal_finance_category?.detailed || undefined,
      currency: tx.iso_currency_code || 'USD',
    });

    return {
      added: response.data.added.map(mapTransaction),
      modified: response.data.modified.map(mapTransaction),
      removed: response.data.removed.map((tx) => tx.transaction_id),
      nextCursor: response.data.next_cursor || undefined,
      hasMore: response.data.has_more,
    };
  }

  async getItemStatus(accessToken: string): Promise<ProviderConnectionStatus> {
    const request: ItemGetRequest = { access_token: accessToken };

    try {
      const response = await plaidClient.itemGet(request);
      const item = response.data.item;

      return {
        connected: !item.error,
        errorCode: item.error?.error_code || undefined,
        errorReason: item.error?.error_message || undefined,
        institutionName: item.institution_id || undefined,
      };
    } catch (error) {
      return {
        connected: false,
        errorReason: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  async createUpdateToken(accessToken: string): Promise<string> {
    if (!isPlaidConfigured()) throw new Error('Plaid is not configured');

    const request: LinkTokenCreateRequest = {
      access_token: accessToken,
      user: { client_user_id: '' } as LinkTokenCreateRequestUser,
      client_name: 'Northstar',
      products: ['transactions'] as Products[],
      country_codes: ['US'] as CountryCode[],
      language: 'en',
      update: { account_selection_enabled: false },
    };

    const response = await plaidClient.linkTokenCreate(request);
    return response.data.link_token;
  }

  async removeItem(accessToken: string): Promise<void> {
    const request: ItemRemoveRequest = { access_token: accessToken };
    await plaidClient.itemRemove(request);
  }
}

export const plaidProvider = new PlaidProvider();