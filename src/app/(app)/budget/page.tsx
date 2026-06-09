'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatMoney } from '@/lib/utils/money';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';

const demoBudget = {
  month: 'January 2024',
  totalIncome: 5200_00,
  totalBudgeted: 4000_00,
  totalSpent: 3450_00,
  groups: [
    {
      name: 'Essentials',
      categories: [
        { id: '1', name: 'Housing', budgeted: 1500_00, spent: 1500_00, rollover: 0 },
        { id: '2', name: 'Groceries', budgeted: 400_00, spent: 320_00, rollover: 15_00 },
        { id: '3', name: 'Transportation', budgeted: 250_00, spent: 180_00, rollover: 0 },
        { id: '4', name: 'Utilities', budgeted: 200_00, spent: 165_00, rollover: 0 },
      ],
    },
    {
      name: 'Lifestyle',
      categories: [
        { id: '5', name: 'Entertainment', budgeted: 100_00, spent: 95_00, rollover: 0 },
        { id: '6', name: 'Dining Out', budgeted: 150_00, spent: 210_00, rollover: 0 },
        { id: '7', name: 'Shopping', budgeted: 200_00, spent: 290_00, rollover: 0 },
        { id: '8', name: 'Health & Fitness', budgeted: 75_00, spent: 45_00, rollover: 10_00 },
      ],
    },
    {
      name: 'Savings & Debt',
      categories: [
        { id: '9', name: 'Emergency Fund', budgeted: 500_00, spent: 500_00, rollover: 0 },
        { id: '10', name: 'Student Loans', budgeted: 300_00, spent: 300_00, rollover: 0 },
        { id: '11', name: 'Vacation Fund', budgeted: 150_00, spent: 0, rollover: 450_00 },
      ],
    },
  ],
};

export default function BudgetPage() {
  const [editingId, setEditingId] = useState<string | null>(null);
  const d = demoBudget;
  const remaining = d.totalBudgeted - d.totalSpent;
  const unallocated = d.totalIncome - d.totalBudgeted;

  return (
    <div className="space-y-6">
      {/* Header with month navigation */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-ink-primary">Budget</h1>
          <p className="text-sm text-ink-tertiary mt-0.5">{d.month}</p>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm">
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm">
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Summary bar */}
      <div className="grid grid-cols-3 gap-3">
        <Card>
          <CardContent className="p-4">
            <p className="text-2xs font-medium text-ink-tertiary uppercase tracking-wider">Budgeted</p>
            <p className="text-lg font-semibold text-ink-primary tabular-nums mt-1">
              {formatMoney(d.totalBudgeted)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-2xs font-medium text-ink-tertiary uppercase tracking-wider">Spent</p>
            <p className="text-lg font-semibold text-negative tabular-nums mt-1">
              {formatMoney(d.totalSpent)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-2xs font-medium text-ink-tertiary uppercase tracking-wider">Unallocated</p>
            <p className="text-lg font-semibold text-positive tabular-nums mt-1">
              {formatMoney(unallocated)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Budget groups */}
      {d.groups.map((group) => (
        <Card key={group.name}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>{group.name}</CardTitle>
              <Button variant="ghost" size="sm">
                <Plus className="w-3.5 h-3.5" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="divide-y divide-border">
              {group.categories.map((cat) => {
                const remaining = cat.budgeted - cat.spent;
                const overBudget = cat.spent > cat.budgeted;
                const pct = cat.budgeted > 0 ? ((cat.spent / cat.budgeted) * 100).toFixed(0) : '0';

                return (
                  <div
                    key={cat.id}
                    className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0 cursor-pointer hover:bg-surface-0 -mx-2 px-2 rounded"
                    onClick={() => setEditingId(editingId === cat.id ? null : cat.id)}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-ink-primary">{cat.name}</span>
                        {overBudget && (
                          <Badge variant="negative">Over</Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-2xs tabular-nums text-ink-tertiary">
                          {formatMoney(cat.spent)} spent
                        </span>
                        {cat.rollover > 0 && (
                          <span className="text-2xs tabular-nums text-positive">
                            +{formatMoney(cat.rollover)} rollover
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-right ml-4">
                      <p className={`text-sm font-medium tabular-nums ${
                        overBudget ? 'text-negative' : 'text-ink-primary'
                      }`}>
                        {overBudget ? '-' : ''}{formatMoney(Math.abs(remaining))}
                      </p>
                      <p className="text-2xs tabular-nums text-ink-tertiary">
                        of {formatMoney(cat.budgeted)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}