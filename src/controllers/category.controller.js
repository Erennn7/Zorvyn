import prisma from '../utils/prisma.js';
import ApiError from '../utils/apiError.js';
import catchAsync from '../utils/catchAsync.js';

export const getCategories = catchAsync(async (_req, res) => {
  const categories = await prisma.category.findMany({
    orderBy: { name: 'asc' },
    select: { id: true, name: true, _count: { select: { records: { where: { isDeleted: false } } } } },
  });

  res.json({
    success: true,
    message: 'Categories fetched successfully',
    data: categories.map((c) => ({ id: c.id, name: c.name, recordCount: c._count.records })),
  });
});

export const createCategory = catchAsync(async (req, res) => {
  const { name } = req.body;

  const existing = await prisma.category.findUnique({ where: { name } });
  if (existing) throw ApiError.badRequest(`Category '${name}' already exists`);

  const category = await prisma.category.create({ data: { name } });
  res.status(201).json({ success: true, message: 'Category created successfully', data: category });
});

