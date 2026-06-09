import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatMoney } from '@/lib/utils/money';
import {
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  AlertTriangle,
} from 'lucide-react';

// Demo data — will be replaced with real data from services
const demoData = {
  netWorth: 47520_00,
  netWorthChange: 1230_00,
  monthlyIncome: 5200_00,
  monthlyExpenses: 3450_00,
  budgetUsed: 3450_00,
  budgetTotal: 4000_00,
  uncategorizedCount: 3,
  recentTransactions: [
    { id: '1', name: 'Whole Foods Market', category: 'Groceries', amount: 67_43, date: '2024-01-15', pending: false },
    { id: '2', name: 'Spotify Premium', category: 'Entertainment', amount: 10_99, date: '2024-01-14', pending: false },
    { id: '3', name: 'Shell Gas Station', category: 'Transportation', amount: 45_00, date: '2024-01-14', pending: false },
    { id: '4', name: 'Amazon.com', category: 'Shopping', amount: 89_99, date: '2024-01-13', pending: true },
    { id: '5', name: 'Salary Deposit', category: 'Income', amount: -2600_00, date: '2024-01-12', pending: false },
  ],
  upcomingBills: [
    { id: '1', name: 'Rent', amount: 1500_00, dueDate: 'Jan 25', daysUntil: 10 },
    { id: '2', name: 'Electric Bill', amount: 85_00, dueDate: 'Jan 28', daysUntil: 13 },
    { id: '3', name: 'Internet', amount: 65_00, dueDate: 'Feb 1', daysUntil: 17 },
  ],
  budgetCategories: [
    { name: 'Housing', spent: 1500_00, budgeted: 1500_00 },
    { name: 'Groceries', spent: 320_00, budgeted: 400_00 },
    { name: 'Transportation', spent: 180_00, budgeted: 250_00 },
    { name: 'Entertainment', spent: 95_00, budgeted: 100_00 },
    { name: 'Shopping', spent: 290_00, budgeted: 200_00 },
    { name: 'Dining Out', spent: 210_00, budgeted: 150_00 },
  ],
};

function BudgetBar({ spent, budgeted }: { spent: number; budgeted: number }) {
  const pct = budgeted > 0 ? Math.min((spent / budgeted) * 100, 100) : 0;
  const over = spent > budgeted;
  return (
    <div className="h-1.5 rounded-full bg-surface-2 overflow-hidden">
      <div
        className={`h-full rounded-full transition-all ${over ? 'bg-negative' : 'bg-accent-600'}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export default function DashboardPage() {
  const d = demoData;
  const budgetPct = d.budgetTotal > 0 ? ((d.budgetUsed / d.budgetTotal) * 100).toFixed(0) : '0';

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-xl font-semibold text-ink-primary">Dashboard</h1>
        <p className="text-sm text-ink-tertiary mt-0.5">January 2024</p>
      </div>

      {/* Alert bar */}
      {d.uncategorizedCount > 0 && (
        <div className="flex items-center gap-2 px-3 py-2.5 rounded-md bg-warn-bg text-sm">
          <AlertTriangle className="w-4 h-4 text-warn-dark shrink-0" />
          <span className="text-warn-dark">
            {d.uncategorizedCount} transactions need categorization
          </span>
        </div>
      )}

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <p className="text-2xs font-medium text-ink-tertiary uppercase tracking-wider">Net Worth</p>
            <p className="text-lg font-semibold text-ink-primary tabular-nums mt-1">
              {formatMoney(d.netWorth)}
            </p>
            <div className="flex items-center gap-1 mt-1">
              <ArrowUpRight className="w-3 h-3 text-positive" />
              <span className="text-2xs text-positive tabular-nums">
                {formatMoney(d.netWorthChange)} this month
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <p className="text-2xs font-medium text-ink-tertiary uppercase tracking-wider">Income</p>
            <p className="text-lg font-semibold text-positive tabular-nums mt-1">
              {formatMoney(d.monthlyIncome)}
            </p>
            <p className="text-2xs text-ink-disabled mt-1">This month</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <p className="text-2xs font-medium text-ink-tertiary uppercase tracking-wider">Expenses</p>
            <p className="text-lg font-semibold text-negative tabular-nums mt-1">
              {formatMoney(d.monthlyExpenses)}
            </p>
            <p className="text-2xs text-ink-disabled mt-1">{budgetPct}% of budget</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <p className="text-2xs font-medium text-ink-tertiary uppercase tracking-wider">Remaining</p>
            <p className="text-lg font-semibold text-ink-primary tabular-nums mt-1">
              {formatMoney(d.budgetTotal - d.budgetUsed)}
            </p>
            <p className="text-2xs text-ink-disabled mt-1">Budget left</p>
          </CardContent>
        </Card>
      </div>

      {/* Budget progress */}
      <Card>
        <CardHeader>
          <CardTitle>Budget Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {d.budgetCategories.map((cat) => {
              const pct = cat.budgeted > 0 ? ((cat.spent / cat.budgeted) * 100).toFixed(0) : '0';
              const over = cat.spent > cat.budgeted;
              return (
                <div key={cat.name}>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-ink-primary">{cat.name}</span>
                    <div className="flex items-center gap-2">
                      <span className="tabular-nums text-ink-secondary">
                        {formatMoney(cat.spent)}
                      </span>
                      <span className="text-ink-disabled">/</span>
                      <span className="tabular-nums text-ink-tertiary">
                        {formatMoney(cat.budgeted)}
                      </span>
                      {over && (
                        <Badge variant="negative" className="ml-1">Over</Badge>
                      )}
                    </div>
                  </div>
                  <BudgetBar spent={cat.spent} budgeted={cat.budgeted} />
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Two column: Transactions + Bills */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Recent Transactions */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Transactions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {d.recentTransactions.map((tx) => (
                <div key={tx.id} className="flex items-center justify-between py-1.5">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-sm text-ink-primary truncate">
                        {tx.name}
                      </p>
                      {tx.pending && (
                        <Badge variant="neutral">Pending</Badge>
                      )}
                    </div>
                    <p className="text-2xs text-ink-tertiary">{tx.category}</p>
                  </div>
                  <span
                    className={`text-sm font-medium tabular-nums ml-3 ${
                      tx.amount < 0 ? 'text-positive' : 'text-ink-primary'
                    }`}
                  >
                    {tx.amount < 0 ? '+' : '-'}
                    {formatMoney(Math.abs(tx.amount))}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Upcoming Bills */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-ink-tertiary" />
              <CardTitle>Upcoming Bills</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {d.upcomingBills.map((bill) => (
                <div key={bill.id} className="flex items-center justify-between py-1.5">
                  <div>
                    <p className="text-sm text-ink-primary">{bill.name}</p>
                    <p className="text-2xs text-ink-tertiary">
                      Due {bill.dueDate} · {bill.daysUntil} days
                    </p>
                  </div>
                  <span className="text-sm font-medium tabular-nums text-ink-primary">
                    {formatMoney(bill.amount)}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}