'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatMoney } from '@/lib/utils/money';
import { TrendingUp, Eye, EyeOff } from 'lucide-react';

const demoNetWorth = {
  current: 47520_00,
  previousMonth: 46290_00,
  change: 1230_00,
  changePct: 2.66,
  assets: {
    total: 71850_00,
    accounts: [
      { name: 'Chase Checking', balance: 8450_00, included: true },
      { name: 'Chase Savings', balance: 15200_00, included: true },
      { name: 'Vanguard 401k', balance: 28000_00, included: true },
      { name: 'Cash', balance: 200_00, included: true },
    ],
  },
  liabilities: {
    total: 24330_00,
    accounts: [
      { name: 'Amex Gold', balance: 1230_00, included: true },
      { name: 'Chase Freedom', balance: 4600_00, included: true },
      { name: 'Student Loan', balance: 18500_00, included: true },
    ],
  },
  history: [
    { month: 'Aug', value: 42000_00 },
    { month: 'Sep', value: 42800_00 },
    { month: 'Oct', value: 43900_00 },
    { month: 'Nov', value: 44200_00 },
    { month: 'Dec', value: 46290_00 },
    { month: 'Jan', value: 47520_00 },
  ],
};

function MiniChart({ data }: { data: { month: string; value: number }[] }) {
  const max = Math.max(...data.map((d) => d.value));
  const min = Math.min(...data.map((d) => d.value));
  const range = max - min || 1;
  const height = 120;
  const width = 100;

  const points = data.map((d, i) => ({
    x: (i / (data.length - 1)) * width,
    y: height - ((d.value - min) / range) * (height - 20) - 10,
  }));

  const pathD = points
    .map((p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `L ${p.x} ${p.y}`))
    .join(' ');

  const areaD = `${pathD} L ${width} ${height} L 0 ${height} Z`;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-32" preserveAspectRatio="none">
      <defs>
        <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--accent-600)" stopOpacity="0.15" />
          <stop offset="100%" stopColor="var(--accent-600)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaD} fill="url(#areaGrad)" />
      <path d={pathD} fill="none" stroke="var(--accent-600)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export default function NetWorthPage() {
  const d = demoNetWorth;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold text-ink-primary">Net Worth</h1>
        <p className="text-sm text-ink-tertiary mt-0.5">Track your wealth over time</p>
      </div>

      {/* Net worth hero card */}
      <Card>
        <CardContent className="p-6">
          <p className="text-2xs font-medium text-ink-tertiary uppercase tracking-wider">Total Net Worth</p>
          <p className="text-3xl font-bold text-ink-primary tabular-nums mt-2">
            {formatMoney(d.current)}
          </p>
          <div className="flex items-center gap-1.5 mt-2">
            <div className="flex items-center gap-0.5 text-positive">
              <TrendingUp className="w-3.5 h-3.5" />
              <span className="text-sm font-medium tabular-nums">{d.changePct}%</span>
            </div>
            <span className="text-sm text-ink-tertiary">
              ({formatMoney(d.change)}) from last month
            </span>
          </div>
          <div className="mt-6">
            <MiniChart data={d.history} />
            <div className="flex justify-between mt-1">
              {d.history.map((h) => (
                <span key={h.month} className="text-2xs text-ink-disabled">{h.month}</span>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Assets vs Liabilities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Assets */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Assets</CardTitle>
              <span className="text-sm font-medium tabular-nums text-positive">
                {formatMoney(d.assets.total)}
              </span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2.5">
              {d.assets.accounts.map((a) => (
                <div key={a.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-ink-primary">{a.name}</span>
                  </div>
                  <span className="text-sm tabular-nums text-ink-primary">
                    {formatMoney(a.balance)}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Liabilities */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Liabilities</CardTitle>
              <span className="text-sm font-medium tabular-nums text-negative">
                {formatMoney(d.liabilities.total)}
              </span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2.5">
              {d.liabilities.accounts.map((a) => (
                <div key={a.name} className="flex items-center justify-between">
                  <span className="text-sm text-ink-primary">{a.name}</span>
                  <span className="text-sm tabular-nums text-negative">
                    -{formatMoney(a.balance)}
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