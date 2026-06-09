// @ts-nocheck
import { PrismaClient } from '@prisma/client';
import { hash } from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create demo user
  const hashedPassword = await hash('demo1234', 12);
  const user = await prisma.user.upsert({
    where: { email: 'demo@northstar.app' },
    update: {},
    create: {
      email: 'demo@northstar.app',
      name: 'Demo User',
      passwordHash: hashedPassword,
      timezone: 'America/New_York',
      currency: 'USD',
    },
  });

  console.log(`  ✓ User: ${user.email}`);

  // Create category groups and categories
  const groupDefs = [
    { name: 'Essentials', type: 'expense', sortOrder: 0, categories: ['Housing', 'Groceries', 'Transportation', 'Utilities'] },
    { name: 'Lifestyle', type: 'expense', sortOrder: 1, categories: ['Entertainment', 'Dining Out', 'Shopping', 'Health & Fitness'] },
    { name: 'Savings & Debt', type: 'expense', sortOrder: 2, categories: ['Emergency Fund', 'Student Loans', 'Vacation Fund'] },
    { name: 'Income', type: 'income', sortOrder: 3, categories: ['Salary', 'Freelance', 'Other Income'] },
    { name: 'Internal', type: 'expense', sortOrder: 4, categories: ['Transfer', 'Credit Card Payment'] },
  ];

  for (const group of groupDefs) {
    const createdGroup = await prisma.categoryGroup.create({
      data: {
        name: group.name,
        type: group.type,
        sortOrder: group.sortOrder,
        userId: user.id,
      },
    });

    for (let i = 0; i < group.categories.length; i++) {
      await prisma.category.create({
        data: {
          name: group.categories[i],
          sortOrder: i,
          groupId: createdGroup.id,
          userId: user.id,
        },
      });
    }
  }

  console.log('  ✓ Category groups & categories');

  // Create demo institution
  const institution = await prisma.institution.create({
    data: {
      name: 'Chase',
      userId: user.id,
    },
  });

  // Create demo accounts (balances in cents)
  const checking = await prisma.account.create({
    data: {
      name: 'Chase Checking',
      type: 'checking',
      subtype: 'checking',
      balance: 845000n,
      availableBalance: 845000n,
      currency: 'USD',
      institutionId: institution.id,
      userId: user.id,
    },
  });

  const savings = await prisma.account.create({
    data: {
      name: 'Chase Savings',
      type: 'savings',
      subtype: 'savings',
      balance: 1520000n,
      availableBalance: 1520000n,
      currency: 'USD',
      institutionId: institution.id,
      userId: user.id,
    },
  });

  const creditCard = await prisma.account.create({
    data: {
      name: 'Amex Gold',
      type: 'credit_card',
      subtype: 'credit',
      balance: 123000n,
      availableBalance: 877000n,
      currency: 'USD',
      userId: user.id,
    },
  });

  const investment = await prisma.account.create({
    data: {
      name: 'Vanguard 401k',
      type: 'investment',
      subtype: '401k',
      balance: 2800000n,
      currency: 'USD',
      userId: user.id,
    },
  });

  const loan = await prisma.account.create({
    data: {
      name: 'Student Loan',
      type: 'loan',
      subtype: 'student',
      balance: 1850000n,
      currency: 'USD',
      userId: user.id,
    },
  });

  const cash = await prisma.account.create({
    data: {
      name: 'Cash',
      type: 'cash',
      subtype: 'cash',
      balance: 20000n,
      currency: 'USD',
      userId: user.id,
    },
  });

  console.log('  ✓ Accounts');

  // Get categories for transactions
  const categories = await prisma.category.findMany({ where: { userId: user.id } });
  const catMap = Object.fromEntries(categories.map((c) => [c.name, c.id]));

  // Create demo transactions for current month
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();

  const txDefs = [
    { name: 'Whole Foods Market', amount: 6743n, dayOffset: -1, categoryName: 'Groceries', accountId: checking.id },
    { name: 'Spotify Premium', amount: 1099n, dayOffset: -2, categoryName: 'Entertainment', accountId: checking.id },
    { name: 'Shell Gas Station', amount: 4500n, dayOffset: -2, categoryName: 'Transportation', accountId: checking.id },
    { name: 'Amazon.com', amount: 8999n, dayOffset: -3, categoryName: 'Shopping', accountId: creditCard.id, pending: true },
    { name: 'Salary Deposit', amount: -260000n, dayOffset: -5, categoryName: 'Salary', accountId: checking.id },
    { name: 'Uber Trip', amount: 1850n, dayOffset: -6, categoryName: 'Transportation', accountId: creditCard.id },
    { name: 'Chipotle', amount: 1285n, dayOffset: -7, categoryName: 'Dining Out', accountId: checking.id },
    { name: 'Netflix', amount: 1599n, dayOffset: -8, categoryName: 'Entertainment', accountId: checking.id },
    { name: 'Target', amount: 4327n, dayOffset: -9, categoryName: 'Shopping', accountId: creditCard.id },
    { name: 'Planet Fitness', amount: 2499n, dayOffset: -10, categoryName: 'Health & Fitness', accountId: checking.id },
    { name: 'Costco Gas', amount: 3800n, dayOffset: -12, categoryName: 'Transportation', accountId: checking.id },
    { name: 'Transfer to Savings', amount: 50000n, dayOffset: -14, categoryName: 'Transfer', accountId: checking.id, isTransfer: true },
    { name: 'Rent Payment', amount: 150000n, dayOffset: -20, categoryName: 'Housing', accountId: checking.id },
    { name: 'Electric Bill', amount: 8500n, dayOffset: -18, categoryName: 'Utilities', accountId: checking.id },
    { name: 'Internet', amount: 6500n, dayOffset: -22, categoryName: 'Utilities', accountId: checking.id },
    { name: 'Car Insurance', amount: 12000n, dayOffset: -25, categoryName: 'Transportation', accountId: checking.id },
    { name: 'Salary Deposit', amount: -260000n, dayOffset: -20, categoryName: 'Salary', accountId: checking.id },
    { name: 'Student Loan Payment', amount: 30000n, dayOffset: -15, categoryName: 'Student Loans', accountId: checking.id },
  ];

  for (const tx of txDefs) {
    const date = new Date(now);
    date.setDate(date.getDate() + (tx.dayOffset || 0));

    await prisma.transaction.create({
      data: {
        name: tx.name,
        amount: tx.amount,
        date,
        pending: tx.pending || false,
        categoryId: catMap[tx.categoryName] || null,
        accountId: tx.accountId,
        currency: 'USD',
        isTransfer: tx.isTransfer || false,
      },
    });
  }

  console.log(`  ✓ ${txDefs.length} transactions`);

  // Create budget period for current month
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  const budgetPeriod = await prisma.budgetPeriod.create({
    data: {
      month: currentMonth,
      year: currentYear,
      userId: user.id,
    },
  });

  // Create budget lines
  const budgetLines = [
    { categoryName: 'Housing', amount: 150000n },
    { categoryName: 'Groceries', amount: 40000n },
    { categoryName: 'Transportation', amount: 25000n },
    { categoryName: 'Utilities', amount: 20000n },
    { categoryName: 'Entertainment', amount: 10000n },
    { categoryName: 'Dining Out', amount: 15000n },
    { categoryName: 'Shopping', amount: 20000n },
    { categoryName: 'Health & Fitness', amount: 7500n },
    { categoryName: 'Emergency Fund', amount: 50000n },
    { categoryName: 'Student Loans', amount: 30000n },
    { categoryName: 'Vacation Fund', amount: 15000n },
  ];

  for (const line of budgetLines) {
    const cat = categories.find((c) => c.name === line.categoryName);
    if (cat) {
      await prisma.budgetLine.create({
        data: {
          plannedAmount: line.amount,
          categoryId: cat.id,
          budgetPeriodId: budgetPeriod.id,
        },
      });
    }
  }

  console.log('  ✓ Budget');

  // Create goals
  const goals = [
    { name: 'Emergency Fund', target: 1000000n, current: 650000n, targetDate: new Date(year + 1, 5, 30) },
    { name: 'Japan Trip', target: 500000n, current: 230000n, targetDate: new Date(year + 1, 8, 1) },
    { name: 'New Laptop', target: 200000n, current: 180000n, targetDate: new Date(year, 11, 15) },
  ];

  for (const goal of goals) {
    await prisma.goal.create({
      data: {
        name: goal.name,
        targetAmount: goal.target,
        currentAmount: goal.current,
        targetDate: goal.targetDate,
        userId: user.id,
      },
    });
  }

  console.log('  ✓ Goals');

  // Create net worth snapshots (last 6 months)
  for (let i = 5; i >= 0; i--) {
    const d = new Date(year, month - i, 1);
    const baseNetWorth = 3200000n + BigInt((5 - i) * 150000);
    const assets = 6500000n + BigInt((5 - i) * 100000);
    const liabilities = assets - baseNetWorth;

    await prisma.netWorthSnapshot.create({
      data: {
        date: d,
        totalAssets: assets,
        totalLiabilities: liabilities,
        netWorth: baseNetWorth,
        userId: user.id,
      },
    });
  }

  console.log('  ✓ Net worth snapshots');
  console.log('\n✅ Seed complete! Login with demo@northstar.app / demo1234');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });