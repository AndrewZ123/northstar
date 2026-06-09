'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatMoney } from '@/lib/utils/money';
import {
  Search,
  Filter,
  ArrowUpDown,
  Split,
  Tag,
  CheckSquare,
  Square,
  MoreHorizontal,
} from 'lucide-react';

const demoTransactions = [
  { id: '1', name: 'Whole Foods Market', category: 'Groceries', account: 'Chase Checking', amount: 67_43, date: 'Jan 15', pending: false, notes: '' },
  { id: '2', name: 'Spotify Premium', category: 'Entertainment', account: 'Chase Checking', amount: 10_99, date: 'Jan 14', pending: false, notes: '' },
  { id: '3', name: 'Shell Gas Station', category: 'Transportation', account: 'Chase Checking', amount: 45_00, date: 'Jan 14', pending: false, notes: '' },
  { id: '4', name: 'Amazon.com', category: 'Uncategorized', account: 'Amex Gold', amount: 89_99, date: 'Jan 13', pending: true, notes: '' },
  { id: '5', name: 'Salary Deposit', category: 'Income', account: 'Chase Checking', amount: -2600_00, date: 'Jan 12', pending: false, notes: 'Bi-weekly' },
  { id: '6', name: 'Uber Trip', category: 'Transportation', account: 'Amex Gold', amount: 18_50, date: 'Jan 11', pending: false, notes: '' },
  { id: '7', name: 'Chipotle', category: 'Dining Out', account: 'Chase Checking', amount: 12_85, date: 'Jan 11', pending: false, notes: '' },
  { id: '8', name: 'Netflix', category: 'Entertainment', account: 'Chase Checking', amount: 15_99, date: 'Jan 10', pending: false, notes: '' },
  { id: '9', name: 'Target', category: 'Shopping', account: 'Amex Gold', amount: 43_27, date: 'Jan 9', pending: false, notes: '' },
  { id: '10', name: 'Planet Fitness', category: 'Health & Fitness', account: 'Chase Checking', amount: 24_99, date: 'Jan 8', pending: false, notes: 'Monthly' },
  { id: '11', name: 'Costco Gas', category: 'Transportation', account: 'Chase Checking', amount: 38_00, date: 'Jan 7', pending: false, notes: '' },
  { id: '12', name: 'Transfer to Savings', category: 'Transfer', account: 'Chase Savings', amount: 500_00, date: 'Jan 6', pending: false, notes: '' },
];

export default function TransactionsPage() {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const filtered = demoTransactions.filter((tx) =>
    tx.name.toLowerCase().includes(search.toLowerCase()) ||
    tx.category.toLowerCase().includes(search.toLowerCase())
  );

  const toggleSelect = (id: string) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelected(next);
  };

  const toggleAll = () => {
    if (selected.size === filtered.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(filtered.map((t) => t.id)));
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-ink-primary">Transactions</h1>
          <p className="text-sm text-ink-tertiary mt-0.5">{demoTransactions.length} transactions</p>
        </div>
        <Button variant="secondary" size="sm">
          <Filter className="w-3.5 h-3.5 mr-1.5" />
          Filter
        </Button>
      </div>

      {/* Bulk actions */}
      {selected.size > 0 && (
        <div className="flex items-center gap-2 p-2.5 rounded-md bg-surface-0 border border-border">
          <span className="text-sm text-ink-secondary">{selected.size} selected</span>
          <div className="flex-1" />
          <Button variant="ghost" size="sm">
            <Tag className="w-3.5 h-3.5 mr-1" />
            Categorize
          </Button>
          <Button variant="ghost" size="sm">
            <Split className="w-3.5 h-3.5 mr-1" />
            Split
          </Button>
        </div>
      )}

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-disabled" />
        <input
          type="text"
          placeholder="Search transactions…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-3 py-2 text-sm bg-surface-0 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-accent-600/20 focus:border-accent-600 transition-colors"
        />
      </div>

      {/* Transaction list */}
      <Card>
        <CardContent className="p-0">
          {/* Table header */}
          <div className="flex items-center px-4 py-2.5 border-b border-border text-2xs font-medium text-ink-tertiary uppercase tracking-wider">
            <button onClick={toggleAll} className="mr-3">
              {selected.size === filtered.length ? (
                <CheckSquare className="w-4 h-4" />
              ) : (
                <Square className="w-4 h-4" />
              )}
            </button>
            <span className="flex-1">Transaction</span>
            <span className="w-24 text-right">Amount</span>
            <span className="w-20 text-right hidden sm:block">Date</span>
          </div>

          {/* Rows */}
          {filtered.map((tx) => (
            <div
              key={tx.id}
              className={`flex items-center px-4 py-3 border-b border-border last:border-0 hover:bg-surface-0/50 transition-colors ${
                selected.has(tx.id) ? 'bg-accent-50' : ''
              }`}
            >
              <button onClick={() => toggleSelect(tx.id)} className="mr-3">
                {selected.has(tx.id) ? (
                  <CheckSquare className="w-4 h-4 text-accent-600" />
                ) : (
                  <Square className="w-4 h-4 text-ink-disabled" />
                )}
              </button>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-ink-primary truncate">{tx.name}</span>
                  {tx.pending && <Badge variant="neutral">Pending</Badge>}
                  {tx.category === 'Uncategorized' && <Badge variant="warn">Review</Badge>}
                </div>
                <p className="text-2xs text-ink-tertiary truncate">
                  {tx.category} · {tx.account}
                </p>
              </div>
              <span
                className={`w-24 text-right text-sm font-medium tabular-nums ${
                  tx.amount < 0 ? 'text-positive' : 'text-ink-primary'
                }`}
              >
                {tx.amount < 0 ? '+' : '-'}
                {formatMoney(Math.abs(tx.amount))}
              </span>
              <span className="w-20 text-right text-2xs text-ink-tertiary hidden sm:block">
                {tx.date}
              </span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}