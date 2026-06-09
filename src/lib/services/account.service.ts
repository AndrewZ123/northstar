import prisma from '@/lib/db';

export async function getAccounts(userId: string) {
  const accounts = await prisma.account.findMany({
    where: { userId, isHidden: false },
    include: {
      institution: true,
      providerConnection: {
        select: { id: true, status: true, lastSyncedAt: true, provider: true },
      },
    },
    orderBy: [{ type: 'asc' }, { name: 'asc' }],
  });

  const grouped = {
    depository: accounts.filter((a: any) => ['checking', 'savings'].includes(a.type)),
    credit: accounts.filter((a: any) => a.type === 'credit_card'),
    loan: accounts.filter((a: any) => a.type === 'loan'),
    investment: accounts.filter((a: any) => a.type === 'investment'),
    other: accounts.filter((a: any) => !['checking', 'savings', 'credit_card', 'loan', 'investment'].includes(a.type)),
  };

  const totalBalance = accounts.reduce((s: number, a: any) => s + a.balance, 0);

  return { accounts, grouped, totalBalance };
}

export async function createManualAccount(
  userId: string,
  data: {
    name: string;
    type: string;
    subtype?: string;
    balance: number;
    availableBalance?: number;
    currency?: string;
  }
) {
  return prisma.account.create({
    data: {
      userId,
      name: data.name,
      type: data.type,
      subtype: data.subtype || 'other',
      balance: data.balance,
      availableBalance: data.availableBalance || null,
      currency: data.currency || 'USD',
      includeInNetWorth: true,
      includeInBudget: true,
    },
  });
}

export async function updateAccountVisibility(
  userId: string,
  accountId: string,
  settings: { includeInNetWorth?: boolean; includeInBudget?: boolean }
) {
  return prisma.account.update({
    where: { id: accountId, userId },
    data: settings,
  });
}

export async function updateAccountBalance(userId: string, accountId: string, balance: number) {
  return prisma.account.update({
    where: { id: accountId, userId },
    data: { balance },
  });
}