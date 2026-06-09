import prisma from '@/lib/db';

export interface NetWorthData {
  currentValue: number;
  totalAssets: number;
  totalLiabilities: number;
  accounts: Array<{
    id: string;
    name: string;
    type: string;
    balance: number;
    isAsset: boolean;
    institutionName: string;
  }>;
  snapshots: Array<{
    id: string;
    date: Date;
    totalAssets: number;
    totalLiabilities: number;
    netWorth: number;
  }>;
  manualAssets: Array<{
    id: string;
    name: string;
    value: number;
    type: string;
  }>;
  manualLiabilities: Array<{
    id: string;
    name: string;
    balance: number;
    type: string;
  }>;
}

const LIABILITY_TYPES = ['credit_card', 'loan'];

export async function getNetWorthData(userId: string): Promise<NetWorthData> {
  const accounts = await prisma.account.findMany({
    where: { userId, isHidden: false, includeInNetWorth: true },
    include: { institution: true },
  });

  const accountData = accounts.map((a) => ({
    id: a.id,
    name: a.name,
    type: a.type,
    balance: Number(a.balance),
    isAsset: !LIABILITY_TYPES.includes(a.type),
    institutionName: a.institution?.name || 'Manual',
  }));

  const totalAssets = accountData
    .filter((a) => a.isAsset)
    .reduce((s, a) => s + Math.max(0, a.balance), 0);

  const totalLiabilities = accountData
    .filter((a) => !a.isAsset)
    .reduce((s, a) => s + Math.abs(a.balance), 0);

  // Manual assets/liabilities
  const manualAssets = await prisma.manualAsset.findMany({
    where: { userId, isHidden: false },
    orderBy: { name: 'asc' },
  });

  const manualLiabilities = await prisma.manualLiability.findMany({
    where: { userId, isHidden: false },
    orderBy: { name: 'asc' },
  });

  const manualAssetTotal = manualAssets.reduce((s, a) => s + Number(a.value), 0);
  const manualLiabilityTotal = manualLiabilities.reduce((s, l) => s + Number(l.balance), 0);

  // Historical aggregate snapshots (accountId is null)
  const snapshots = await prisma.netWorthSnapshot.findMany({
    where: { userId, accountId: null },
    orderBy: { date: 'desc' },
    take: 24,
  });

  return {
    currentValue: (totalAssets + manualAssetTotal) - (totalLiabilities + manualLiabilityTotal),
    totalAssets: totalAssets + manualAssetTotal,
    totalLiabilities: totalLiabilities + manualLiabilityTotal,
    accounts: accountData,
    snapshots: snapshots.map((s) => ({
      id: s.id,
      date: s.date,
      totalAssets: Number(s.totalAssets),
      totalLiabilities: Number(s.totalLiabilities),
      netWorth: Number(s.netWorth),
    })),
    manualAssets: manualAssets.map((a) => ({
      id: a.id,
      name: a.name,
      value: Number(a.value),
      type: a.type,
    })),
    manualLiabilities: manualLiabilities.map((l) => ({
      id: l.id,
      name: l.name,
      balance: Number(l.balance),
      type: l.type,
    })),
  };
}

export async function createNetWorthSnapshot(userId: string) {
  const data = await getNetWorthData(userId);

  return prisma.netWorthSnapshot.create({
    data: {
      userId,
      accountId: null,
      date: new Date(),
      balance: BigInt(data.currentValue),
      totalAssets: BigInt(data.totalAssets),
      totalLiabilities: BigInt(data.totalLiabilities),
      netWorth: BigInt(data.currentValue),
    },
  });
}