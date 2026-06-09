import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatMoney } from '@/lib/utils/money';
import { Plus, Target } from 'lucide-react';

const demoGoals = [
  { id: '1', name: 'Emergency Fund', target: 10000_00, current: 6500_00, targetDate: 'Jun 2024', monthlyNeeded: 500_00, linkedAccount: 'Chase Savings' },
  { id: '2', name: 'Japan Trip', target: 5000_00, current: 2300_00, targetDate: 'Sep 2024', monthlyNeeded: 383_00, linkedAccount: null },
  { id: '3', name: 'New Laptop', target: 2000_00, current: 1800_00, targetDate: 'Feb 2024', monthlyNeeded: 200_00, linkedAccount: null },
  { id: '4', name: 'Car Down Payment', target: 8000_00, current: 1200_00, targetDate: 'Dec 2024', monthlyNeeded: 600_00, linkedAccount: null },
];

function ProgressBar({ current, target }: { current: number; target: number }) {
  const pct = target > 0 ? Math.min((current / target) * 100, 100) : 0;
  return (
    <div className="h-1.5 rounded-full bg-surface-2 overflow-hidden">
      <div className="h-full rounded-full bg-accent-600 transition-all" style={{ width: `${pct}%` }} />
    </div>
  );
}

export default function GoalsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-ink-primary">Goals</h1>
          <p className="text-sm text-ink-tertiary mt-0.5">Savings goals & sinking funds</p>
        </div>
        <Button size="sm">
          <Plus className="w-3.5 h-3.5 mr-1.5" />
          New Goal
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {demoGoals.map((goal) => {
          const pct = goal.target > 0 ? ((goal.current / goal.target) * 100).toFixed(0) : '0';
          const remaining = goal.target - goal.current;
          return (
            <Card key={goal.id}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="flex items-center justify-center w-8 h-8 rounded-md bg-accent-600/10">
                      <Target className="w-4 h-4 text-accent-600" />
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-ink-primary">{goal.name}</h3>
                      <p className="text-2xs text-ink-tertiary">Target: {goal.targetDate}</p>
                    </div>
                  </div>
                  <span className="text-sm font-medium tabular-nums text-ink-secondary">{pct}%</span>
                </div>

                <div className="mt-4">
                  <ProgressBar current={goal.current} target={goal.target} />
                </div>

                <div className="flex items-center justify-between mt-3">
                  <div>
                    <p className="text-sm font-medium tabular-nums text-ink-primary">
                      {formatMoney(goal.current)}
                    </p>
                    <p className="text-2xs text-ink-tertiary">saved of {formatMoney(goal.target)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm tabular-nums text-ink-secondary">
                      {formatMoney(remaining)}
                    </p>
                    <p className="text-2xs text-ink-tertiary">
                      {formatMoney(goal.monthlyNeeded)}/mo needed
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}