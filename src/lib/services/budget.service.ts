import prisma from '@/lib/db';

export interface BudgetMonthData {
  month: number;
  year: number;
  groups: Array<{
    id: string;
    name: string;
    categories: Array<{
      id: string;
      name: string;
      icon: string | null;
      planned: number;
      actual: number;
      remaining: number;
      rollover: number;
    }>;
  }>;
  totalPlanned: number;
  totalActual: number;
  totalRemaining: number;
}

export async function getBudgetMonth(
  userId: string,
  month: number,
  year: number
): Promise<BudgetMonthData> {
  let budgetPeriod = await prisma.budgetPeriod.findFirst({
    where: { userId, month, year },
    include: {
      lines: {
        include: { category: { include: { group: true } } },
        orderBy: { category: { sortOrder: 'asc' } },
      },
    },
  });

  if (!budgetPeriod) {
    budgetPeriod = await prisma.budgetPeriod.create({
      data: { userId, month, year },
      include: {
        lines: { include: { category: { include: { group: true } } } },
      },
    });
  }

  const monthStart = new Date(year, month - 1, 1);
  const monthEnd = new Date(year, month, 0, 23, 59, 59);

  const transactions = await prisma.transaction.findMany({
    where: {
      account: { userId },
      date: { gte: monthStart, lte: monthEnd },
      isTransfer: false,
      isExcluded: false,
    },
    select: { categoryId: true, amount: true },
  });

  const actualsByCategory = new Map<string, number>();
  for (const tx of transactions) {
    const catId = tx.categoryId || 'uncategorized';
    const current = actualsByCategory.get(catId) || 0;
    actualsByCategory.set(catId, current + Number(tx.amount));
  }

  const groups = await prisma.categoryGroup.findMany({
    where: { userId },
    include: { categories: { orderBy: { sortOrder: 'asc' } } },
    orderBy: { sortOrder: 'asc' },
  });

  const groupData = groups.map((group) => ({
    id: group.id,
    name: group.name,
    categories: group.categories.map((cat) => {
      const budgetLine = budgetPeriod?.lines.find(
        (l) => l.categoryId === cat.id
      );
      const planned = Number(budgetLine?.plannedAmount || 0);
      const actual = actualsByCategory.get(cat.id) || 0;
      const rollover = Number(budgetLine?.rolloverIn || 0);

      return {
        id: cat.id,
        name: cat.name,
        icon: cat.icon,
        planned,
        actual,
        remaining: (planned + rollover) - actual,
        rollover,
      };
    }),
  }));

  const totalPlanned = groupData.reduce(
    (s, g) => s + g.categories.reduce((cs, c) => cs + c.planned + c.rollover, 0),
    0
  );
  const totalActual = groupData.reduce(
    (s, g) => s + g.categories.reduce((cs, c) => cs + c.actual, 0),
    0
  );

  return {
    month,
    year,
    groups: groupData,
    totalPlanned,
    totalActual,
    totalRemaining: totalPlanned - totalActual,
  };
}

export async function setBudgetLine(
  userId: string,
  month: number,
  year: number,
  categoryId: string,
  plannedAmount: bigint
) {
  let budgetPeriod = await prisma.budgetPeriod.findFirst({
    where: { userId, month, year },
  });

  if (!budgetPeriod) {
    budgetPeriod = await prisma.budgetPeriod.create({
      data: { userId, month, year },
    });
  }

  return prisma.budgetLine.upsert({
    where: {
      budgetPeriodId_categoryId: {
        budgetPeriodId: budgetPeriod.id,
        categoryId,
      },
    },
    create: {
      budgetPeriodId: budgetPeriod.id,
      categoryId,
      plannedAmount,
    },
    update: { plannedAmount },
  });
}