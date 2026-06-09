import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatMoney } from '@/lib/utils/money';
import { Calendar, Repeat, ArrowUpRight, ArrowDownRight } from 'lucide-react';

const demoRecurring = {
  monthlyTotal: 2122_96,
  items: [
    { id: '1', name: 'Rent', amount: 1500_00, frequency: 'Monthly', nextDate: 'Jan 25', daysUntil: 10, type: 'fixed' as const, category: 'Housing', account: 'Chase Checking' },
    { id: '2', name: 'Spotify Premium', amount: 10_99, frequency: 'Monthly', nextDate: 'Feb 1', daysUntil: 17, type: 'fixed' as const, category: 'Entertainment', account: 'Chase Checking' },
    { id: '3', name: 'Netflix', amount: 15_99, frequency: 'Monthly', nextDate: 'Feb 5', daysUntil: 21, type: 'fixed' as const, category: 'Entertainment', account: 'Chase Checking' },
    { id: '4', name: 'Planet Fitness', amount: 24_99, frequency: 'Monthly', nextDate: 'Jan 20', daysUntil: 5, type: 'fixed' as const, category: 'Health & Fitness', account: 'Chase Checking' },
    { id: '5', name: 'Electric Bill', amount: 85_00, frequency: 'Monthly', nextDate: 'Jan 28', daysUntil: 13, type: 'variable' as const, category: 'Utilities', account: 'Chase Checking', averageAmount: 78_00 },
    { id: '6', name: 'Internet', amount: 65_00, frequency: 'Monthly', nextDate: 'Feb 1', daysUntil: 17, type: 'fixed' as const, category: 'Utilities', account: 'Chase Checking' },
    { id: '7', name: 'Car Insurance', amount: 120_00, frequency: 'Monthly', nextDate: 'Feb 15', daysUntil: 31, type: 'fixed' as const, category: 'Transportation', account: 'Chase Checking' },
    { id: '8', name: 'Groceries', amount: 300_99, frequency: 'Weekly', nextDate: 'Jan 18', daysUntil: 3, type: 'variable' as const, category: 'Groceries', account: 'Chase Checking', averageAmount: 280_00 },
  ],
};

export default function RecurringPage() {
  const d = demoRecurring;
  const upcoming = [...d.items].sort((a, b) => a.daysUntil - b.daysUntil);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-ink-primary">Bills & Recurring</h1>
          <p className="text-sm text-ink-tertiary mt-0.5">
            Monthly total: <span className="font-medium tabular-nums text-ink-primary">{formatMoney(d.monthlyTotal)}</span>
          </p>
        </div>
      </div>

      {/* Upcoming soon alert */}
      <div className="flex items-center gap-2 px-3 py-2.5 rounded-md bg-surface-0 border border-border text-sm">
        <Calendar className="w-4 h-4 text-ink-tertiary shrink-0" />
        <span className="text-ink-secondary">
          {upcoming.filter((i) => i.daysUntil <= 7).length} bills due in the next 7 days
        </span>
      </div>

      {/* Recurring list */}
      <Card>
        <CardHeader>
          <CardTitle>Upcoming</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="divide-y divide-border">
            {upcoming.map((item) => {
              const isSoon = item.daysUntil <= 7;
              const isOverdue = item.daysUntil <= 0;
              return (
                <div key={item.id} className="flex items-center py-3 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-center w-8 h-8 rounded-md bg-surface-2 mr-3">
                    <Repeat className="w-4 h-4 text-ink-tertiary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-ink-primary">{item.name}</span>
                      {item.type === 'variable' && (
                        <Badge variant="neutral">Variable</Badge>
                      )}
                    </div>
                    <p className="text-2xs text-ink-tertiary">
                      {item.category} · {item.frequency} · {item.account}
                    </p>
                  </div>
                  <div className="text-right ml-4">
                    <p className="text-sm font-medium tabular-nums text-ink-primary">
                      {formatMoney(item.amount)}
                    </p>
                    <p className={`text-2xs ${
                      isOverdue ? 'text-negative font-medium' : isSoon ? 'text-warn-dark' : 'text-ink-tertiary'
                    }`}>
                      {isOverdue ? 'Overdue' : `${item.daysUntil} days`}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}