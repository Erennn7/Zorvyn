import prisma from '../utils/prisma.js';
import catchAsync from '../utils/catchAsync.js';

export const getSummary = catchAsync(async (req, res) => {
  const { startDate, endDate } = req.query;
  const baseWhere = { isDeleted: false };

  if (startDate || endDate) {
    baseWhere.date = {};
    if (startDate) baseWhere.date.gte = new Date(startDate);
    if (endDate) baseWhere.date.lte = new Date(endDate);
  }

  // Totals
  const [incomeAgg, expenseAgg] = await Promise.all([
    prisma.record.aggregate({ where: { ...baseWhere, type: 'income' }, _sum: { amount: true } }),
    prisma.record.aggregate({ where: { ...baseWhere, type: 'expense' }, _sum: { amount: true } }),
  ]);
  const totalIncome = Number(incomeAgg._sum.amount || 0);
  const totalExpenses = Number(expenseAgg._sum.amount || 0);

  // Category breakdown
  const categoryBreakdownRaw = await prisma.record.groupBy({ by: ['categoryId', 'type'], where: baseWhere, _sum: { amount: true } });
  const categoryIds = [...new Set(categoryBreakdownRaw.map((r) => r.categoryId))];
  const categories = await prisma.category.findMany({ where: { id: { in: categoryIds } }, select: { id: true, name: true } });
  const categoryMap = Object.fromEntries(categories.map((c) => [c.id, c.name]));

  const categoryBreakdown = categoryBreakdownRaw.map((row) => ({
    categoryId: row.categoryId,
    category: categoryMap[row.categoryId] || 'Unknown',
    type: row.type,
    total: Number(row._sum.amount || 0),
  }));

  // Recent 5
  const recentTransactions = await prisma.record.findMany({
    where: baseWhere,
    include: { category: { select: { id: true, name: true } }, user: { select: { id: true, name: true } } },
    orderBy: { date: 'desc' },
    take: 5,
  });

  // Monthly breakdown
  const dateFilter = ['"isDeleted" = false'];
  const params = [];
  if (startDate) { params.push(new Date(startDate)); dateFilter.push(`"date" >= $${params.length}`); }
  if (endDate) { params.push(new Date(endDate)); dateFilter.push(`"date" <= $${params.length}`); }

  const monthlyRaw = await prisma.$queryRawUnsafe(
    `SELECT TO_CHAR("date", 'YYYY-MM') AS month, "type", SUM("amount") AS total FROM "records" WHERE ${dateFilter.join(' AND ')} GROUP BY month, "type" ORDER BY month DESC`,
    ...params,
  );

  const monthlyMap = {};
  for (const row of monthlyRaw) {
    if (!monthlyMap[row.month]) monthlyMap[row.month] = { month: row.month, income: 0, expense: 0 };
    monthlyMap[row.month][row.type] = Number(row.total || 0);
  }

  res.json({
    success: true,
    message: 'Dashboard summary fetched successfully',
    data: {
      totalIncome,
      totalExpenses,
      netBalance: totalIncome - totalExpenses,
      categoryBreakdown,
      recentTransactions,
      monthlyBreakdown: Object.values(monthlyMap).sort((a, b) => b.month.localeCompare(a.month)),
    },
  });
});
