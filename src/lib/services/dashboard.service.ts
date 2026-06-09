import prisma from '@/lib/db';
import { centsToDollars } from '@/lib/utils/money';

export interface DashboardData {
  currentMonth: {
    income: number;
    expenses: number;
    netCashFlow: number;
    budgetTotal: number;
    budgetSpent: number;
    uncategorizedCount: number;
  };
  budgetProgress: Array<{
    categoryId: string;
    categoryName: string;
    categoryIcon: string | null;
    planned: number;
    spent: number;
    remaining: number;
  }>;
  recentTransactions: Array<{
    id: string;
    name: string;
    merchantName: string | null;
    amount: number;
    date: Date;
    categoryName: string | null;
    pending: boolean;
    accountName: string;
  }>;
  accounts: Array<{
    id: string;
    name: string;
    type: string;
    balance: number;
    institutionName: string;
  }>;
}

export async function getDashboardData(userId: string): Promise<DashboardData> {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

  // Get current month transactions (through user's accounts)
  const transactions = await prisma.transaction.findMany({
    where: {
      account: { userId, isHidden: false },
      date: { gte: monthStart, lte: monthEnd },
      isExcluded: false,
    },
    include: { category: true, account: true },
  });

  const income = transactions
    .filter((t) => t.amount < 0 && !t.isTransfer)
    .reduce((sum, t) => sum + Math.abs(Number(t.amount)), 0);

  const expenses = transactions
    .filter((t) => t.amount > 0 && !t.isTransfer)
    .reduce((sum, t) => sum + Number(t.amount), 0);

  // Get budget for current month
  const budgetPeriod = await prisma.budgetPeriod.findFirst({
    where: { userId, month: now.getMonth() + 1, year: now.getFullYear() },
    include: {
      lines: { include: { category: true } },
    },
  });

  const budgetTotal = budgetPeriod?.lines.reduce((s, l) => s + Number(l.plannedAmount), 0) || 0;
  const budgetSpent = budgetPeriod?.lines.reduce((s, l) => s + Number(l.actualAmount), 0) || 0;

  // Uncategorized count
  const uncategorizedCount = await prisma.transaction.count({
    where: {
      account: { userId },
      categoryId: null,
      date: { gte: monthStart, lte: monthEnd },
      isTransfer: false,
      isExcluded: false,
    },
  });

  // Budget progress by category
  const budgetProgress = (budgetPeriod?.lines || []).map((line) => ({
    categoryId: line.categoryId,
    categoryName: line.category?.name || 'Uncategorized',
    categoryIcon: line.category?.icon || null,
    planned: Number(line.plannedAmount),
    spent: Number(line.actualAmount),
    remaining: Number(line.plannedAmount) - Number(line.actualAmount),
  }));

  // Recent transactions
  const recentTx = await prisma.transaction.findMany({
    where: {
      account: { userId, isHidden: false },
    },
    include: { category: true, account: true },
    orderBy: { date: 'desc' },
    take: 10,
  });

  const recentTransactions = recentTx.map((t) => ({
    id: t.id,
    name: t.name,
    merchantName: t.merchantName,
    amount: Number(t.amount),
    date: t.date,
    categoryName: t.category?.name || null,
    pending: t.pending,
    accountName: t.account.name,
  }));

  // Accounts summary
  const accounts = await prisma.account.findMany({
    where: { userId, isHidden: false, includeInNetWorth: true },
    include: { institution: true },
    orderBy: { name: 'asc' },
  });

  return {
    currentMonth: {
      income,
      expenses,
      netCashFlow: income - expenses,
      budgetTotal,
      budgetSpent,
      uncategorizedCount,
    },
    budgetProgress,
    recentTransactions,
    accounts: accounts.map((a) => ({
      id: a.id,
      name: a.name,
      type: a.type,
      balance: Number(a.balance),
      institutionName: a.institution?.name || 'Manual',
    })),
  };
}