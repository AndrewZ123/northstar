'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

const STEPS = ['welcome', 'bank', 'accounts', 'categories', 'done'] as const;
type Step = (typeof STEPS)[number];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>('welcome');
  const [accountName, setAccountName] = useState('');
  const [accountType, setAccountType] = useState('checking');
  const [startingBalance, setStartingBalance] = useState('');

  const stepIndex = STEPS.indexOf(step);
  const progress = ((stepIndex + 1) / STEPS.length) * 100;

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* Progress bar */}
        <div className="mb-8">
          <div className="h-1 bg-neutral-200 dark:bg-neutral-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-accent transition-all duration-500 ease-out rounded-full"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-xs text-neutral-500 mt-2">
            Step {stepIndex + 1} of {STEPS.length}
          </p>
        </div>

        {/* Welcome */}
        {step === 'welcome' && (
          <div className="text-center">
            <h1 className="text-3xl font-semibold text-neutral-900 dark:text-neutral-100 tracking-tight">
              Welcome to Northstar
            </h1>
            <p className="mt-3 text-neutral-600 dark:text-neutral-400 leading-relaxed">
              Your personal finance dashboard. Track spending, build budgets,
              and watch your net worth grow.
            </p>
            <div className="mt-8 space-y-3">
              <Button onClick={() => setStep('bank')} className="w-full" size="lg">
                Get started
              </Button>
              <p className="text-xs text-neutral-400">
                Takes about 2 minutes to set up
              </p>
            </div>
          </div>
        )}

        {/* Bank connection */}
        {step === 'bank' && (
          <div>
            <h2 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100 mb-2">
              Connect your bank
            </h2>
            <p className="text-neutral-600 dark:text-neutral-400 mb-6">
              Link your accounts with Plaid for automatic transaction import.
              You can always add accounts manually later.
            </p>
            <div className="space-y-4">
              <Card className="p-6 border-2 border-dashed border-neutral-300 dark:border-neutral-700 hover:border-accent transition-colors cursor-pointer">
                <div className="text-center">
                  <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                    Connect with Plaid
                  </p>
                  <p className="text-xs text-neutral-500 mt-1">
                    Secure bank connection — supports 10,000+ institutions
                  </p>
                </div>
              </Card>
              <Button
                variant="ghost"
                className="w-full text-neutral-500"
                onClick={() => setStep('accounts')}
              >
                Skip — I'll add accounts manually
              </Button>
            </div>
          </div>
        )}

        {/* Manual account */}
        {step === 'accounts' && (
          <div>
            <h2 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100 mb-2">
              Add an account
            </h2>
            <p className="text-neutral-600 dark:text-neutral-400 mb-6">
              Start with your primary checking account. You can add more later.
            </p>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                  Account name
                </label>
                <Input
                  placeholder="e.g. Chase Checking"
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                  Account type
                </label>
                <select
                  className="w-full rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 px-3 py-2 text-sm"
                  value={accountType}
                  onChange={(e) => setAccountType(e.target.value)}
                >
                  <option value="checking">Checking</option>
                  <option value="savings">Savings</option>
                  <option value="credit_card">Credit Card</option>
                  <option value="cash">Cash</option>
                  <option value="investment">Investment</option>
                  <option value="loan">Loan</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                  Current balance
                </label>
                <Input
                  type="number"
                  placeholder="0.00"
                  value={startingBalance}
                  onChange={(e) => setStartingBalance(e.target.value)}
                />
              </div>
              <div className="flex gap-3 pt-2">
                <Button variant="ghost" onClick={() => setStep('bank')}>
                  Back
                </Button>
                <Button
                  className="flex-1"
                  onClick={() => setStep('categories')}
                >
                  Continue
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Categories */}
        {step === 'categories' && (
          <div>
            <h2 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100 mb-2">
              Set up your budget
            </h2>
            <p className="text-neutral-600 dark:text-neutral-400 mb-6">
              We've created default categories to get you started. You can
              customize these anytime in Settings.
            </p>
            <div className="space-y-2">
              {[
                { group: 'Housing', cats: ['Rent/Mortgage', 'Utilities'] },
                { group: 'Food', cats: ['Groceries', 'Dining Out'] },
                { group: 'Transport', cats: ['Gas', 'Parking'] },
                { group: 'Personal', cats: ['Entertainment', 'Shopping'] },
              ].map((g) => (
                <Card key={g.group} className="p-4">
                  <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                    {g.group}
                  </p>
                  <p className="text-xs text-neutral-500 mt-1">
                    {g.cats.join(' · ')}
                  </p>
                </Card>
              ))}
            </div>
            <div className="flex gap-3 mt-6">
              <Button variant="ghost" onClick={() => setStep('accounts')}>
                Back
              </Button>
              <Button className="flex-1" onClick={() => setStep('done')}>
                Looks good
              </Button>
            </div>
          </div>
        )}

        {/* Done */}
        {step === 'done' && (
          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
              </svg>
            </div>
            <h2 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100 mb-2">
              You're all set
            </h2>
            <p className="text-neutral-600 dark:text-neutral-400 mb-8">
              Your budget is ready. Head to the dashboard to see your finances at a glance.
            </p>
            <Button onClick={() => router.push('/')} size="lg">
              Go to Dashboard
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}