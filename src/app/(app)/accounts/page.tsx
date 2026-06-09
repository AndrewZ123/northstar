import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatMoney } from '@/lib/utils/money';
import { RefreshCw, Plus, CreditCard, Building2, Wallet, TrendingDown, TrendingUp, Landmark } from 'lucide-react';
import { Button } from '@/components/ui/button';

const demoAccounts = {
  totalBalance: 47520_00,
  accounts: [
    { id: '1', name: 'Chase Checking', institution: 'Chase', type: 'checking', balance: 8450_00, available: 8450_00, syncStatus: 'synced', lastSync: '2 hours ago', connected: true },
    { id: '2', name: 'Chase Savings', institution: 'Chase', type: 'savings', balance: 15200_00, available: 15200_00, syncStatus: 'synced', lastSync: '2 hours ago', connected: true },
    { id: '3', name: 'Amex Gold', institution: 'American Express', type: 'credit', balance: -1230_00, available: 8770_00, syncStatus: 'synced', lastSync: '4 hours ago', connected: true },
    { id: '4', name: 'Vanguard 401k', institution: 'Vanguard', type: 'investment', balance: 28000_00, available: null, syncStatus: 'synced', lastSync: '1 day ago', connected: true },
    { id: '5', name: 'Student Loan', institution: 'Navient', type: 'loan', balance: -18500_00, available: null, syncStatus: 'synced', lastSync: '1 day ago', connected: true },
    { id: '6', name: 'Cash', institution: 'Manual', type: 'cash', balance: 200_00, available: 200_00, syncStatus: null, lastSync: null, connected: false },
    { id: '7', name: 'Chase Freedom', institution: 'Chase', type: 'credit', balance: -4600_00, available: 5400_00, syncStatus: 'error', lastSync: '3 days ago', connected: true },
  ],
};

function getAccountIcon(type: string) {
  switch (type) {
    case 'checking':
    case 'savings':
      return Building2;
    case 'credit':
      return CreditCard;
    case 'investment':
      return TrendingUp;
    case 'loan':
      return TrendingDown;
    case 'cash':
      return Wallet;
    default:
      return Landmark;
  }
}

function getSyncBadge(status: string | null) {
  if (!status) return null;
  if (status === 'synced') return <Badge variant="positive">Synced</Badge>;
  if (status === 'syncing') return <Badge variant="neutral">Syncing…</Badge>;
  if (status === 'error') return <Badge variant="negative">Reconnect</Badge>;
  return null;
}

export default function AccountsPage() {
  const d = demoAccounts;

  const grouped = {
    'Bank Accounts': d.accounts.filter((a) => ['checking', 'savings'].includes(a.type)),
    'Credit Cards': d.accounts.filter((a) => a.type === 'credit'),
    'Investments': d.accounts.filter((a) => a.type === 'investment'),
    'Loans': d.accounts.filter((a) => a.type === 'loan'),
    'Cash': d.accounts.filter((a) => a.type === 'cash'),
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-ink-primary">Accounts</h1>
          <p className="text-sm text-ink-tertiary mt-0.5">
            Net balance: <span className="tabular-nums font-medium text-ink-primary">{formatMoney(d.totalBalance)}</span>
          </p>
        </div>
        <Button size="sm">
          <Plus className="w-3.5 h-3.5 mr-1.5" />
          Add Account
        </Button>
      </div>

      {/* Account groups */}
      {Object.entries(grouped).map(([groupName, accounts]) => {
        if (accounts.length === 0) return null;
        const groupTotal = accounts.reduce((sum, a) => sum + a.balance, 0);
        return (
          <Card key={groupName}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>{groupName}</CardTitle>
                <span className="text-sm tabular-nums text-ink-secondary">
                  {formatMoney(groupTotal)}
                </span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="divide-y divide-border">
                {accounts.map((account) => {
                  const Icon = getAccountIcon(account.type);
                  return (
                    <div key={account.id} className="flex items-center py-3 first:pt-0 last:pb-0">
                      <div className="flex items-center justify-center w-8 h-8 rounded-md bg-surface-2 mr-3">
                        <Icon className="w-4 h-4 text-ink-tertiary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-ink-primary">{account.name}</span>
                          {getSyncBadge(account.syncStatus)}
                        </div>
                        <p className="text-2xs text-ink-tertiary">
                          {account.institution}
                          {account.lastSync && ` · Last sync ${account.lastSync}`}
                        </p>
                      </div>
                      <div className="text-right ml-4">
                        <p className={`text-sm font-medium tabular-nums ${
                          account.balance < 0 ? 'text-negative' : 'text-ink-primary'
                        }`}>
                          {formatMoney(account.balance)}
                        </p>
                        {account.available !== null && account.type === 'credit' && (
                          <p className="text-2xs tabular-nums text-ink-tertiary">
                            {formatMoney(account.available)} available
                          </p>
                        )}
                      </div>
                      {account.syncStatus === 'error' && (
                        <Button variant="ghost" size="sm" className="ml-2">
                          <RefreshCw className="w-3.5 h-3.5" />
                        </Button>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}