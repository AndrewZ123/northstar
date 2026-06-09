import prisma from '@/lib/db';

export interface TransactionFilters {
  search?: string;
  categoryId?: string;
  accountId?: string;
  dateFrom?: Date;
  dateTo?: Date;
  minAmount?: number;
  maxAmount?: number;
  pending?: boolean;
  isTransfer?: boolean;
  hasCategory?: boolean;
}

export interface PaginatedTransactions {
  transactions: any[];
  total: number;
  page: number;
  pageSize: number;
}

export async function getTransactions(
  userId: string,
  filters: TransactionFilters = {},
  page = 1,
  pageSize = 50
): Promise<PaginatedTransactions> {
  const where: any = {
    account: { userId, isHidden: false },
  };

  if (filters.search) {
    where.OR = [
      { name: { contains: filters.search, mode: 'insensitive' } },
      { merchantName: { contains: filters.search, mode: 'insensitive' } },
      { notes: { contains: filters.search, mode: 'insensitive' } },
    ];
  }

  if (filters.categoryId) where.categoryId = filters.categoryId;
  if (filters.accountId) where.accountId = filters.accountId;
  if (filters.pending !== undefined) where.pending = filters.pending;
  if (filters.isTransfer !== undefined) where.isTransfer = filters.isTransfer;

  if (filters.hasCategory === false) where.categoryId = null;
  if (filters.hasCategory === true) where.categoryId = { not: null };

  if (filters.dateFrom || filters.dateTo) {
    where.date = {};
    if (filters.dateFrom) where.date.gte = filters.dateFrom;
    if (filters.dateTo) where.date.lte = filters.dateTo;
  }

  if (filters.minAmount !== undefined || filters.maxAmount !== undefined) {
    where.amount = {};
    if (filters.minAmount !== undefined) where.amount.gte = filters.minAmount;
    if (filters.maxAmount !== undefined) where.amount.lte = filters.maxAmount;
  }

  const [transactions, total] = await Promise.all([
    prisma.transaction.findMany({
      where,
      include: { category: true, account: true, splits: true },
      orderBy: { date: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.transaction.count({ where }),
  ]);

  return { transactions, total, page, pageSize };
}

export async function updateTransaction(
  userId: string,
  transactionId: string,
  data: {
    categoryId?: string;
    notes?: string;
    isExcluded?: boolean;
  }
) {
  // Verify ownership through account
  const tx = await prisma.transaction.findFirst({
    where: { id: transactionId, account: { userId } },
  });
  if (!tx) throw new Error('Transaction not found');

  return prisma.transaction.update({
    where: { id: transactionId },
    data,
  });
}

export async function bulkCategorize(
  userId: string,
  transactionIds: string[],
  categoryId: string
) {
  return prisma.transaction.updateMany({
    where: {
      id: { in: transactionIds },
      account: { userId },
    },
    data: { categoryId },
  });
}

export async function splitTransaction(
  userId: string,
  transactionId: string,
  splits: Array<{ amount: bigint; categoryId: string; notes?: string }>
) {
  const tx = await prisma.transaction.findFirst({
    where: { id: transactionId, account: { userId } },
  });

  if (!tx) throw new Error('Transaction not found');

  const totalSplit = splits.reduce((sum, s) => sum + Number(s.amount), 0);
  if (totalSplit !== Number(tx.amount)) {
    throw new Error('Split amounts must equal transaction amount');
  }

  await prisma.transactionSplit.deleteMany({
    where: { transactionId },
  });

  await prisma.transactionSplit.createMany({
    data: splits.map((s) => ({
      transactionId,
      amount: s.amount,
      categoryId: s.categoryId,
      notes: s.notes || null,
    })),
  });

  return prisma.transaction.findFirst({
    where: { id: transactionId },
    include: { splits: true, category: true },
  });
}