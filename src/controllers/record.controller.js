import prisma from '../utils/prisma.js';
import ApiError from '../utils/apiError.js';
import catchAsync from '../utils/catchAsync.js';

const recordInclude = {
  category: { select: { id: true, name: true } },
  user: { select: { id: true, name: true, email: true } },
};

export const createRecord = catchAsync(async (req, res) => {
  const { amount, type, categoryId, date, notes } = req.body;

  const category = await prisma.category.findUnique({ where: { id: categoryId } });
  if (!category) throw ApiError.badRequest('Category not found');

  const record = await prisma.record.create({
    data: { amount, type, categoryId, date: new Date(date), notes: notes || null, userId: req.user.id },
    include: recordInclude,
  });

  res.status(201).json({ success: true, message: 'Record created successfully', data: record });
});

export const getRecords = catchAsync(async (req, res) => {
  const { type, categoryId, startDate, endDate, search, page, limit } = req.query;
  const where = { isDeleted: false };
  if (type) where.type = type;
  if (categoryId) where.categoryId = categoryId;

  if (startDate || endDate) {
    where.date = {};
    if (startDate) where.date.gte = new Date(startDate);
    if (endDate) where.date.lte = new Date(endDate);
  }

  if (search) {
    where.OR = [
      { notes: { contains: search, mode: 'insensitive' } },
      { category: { name: { contains: search, mode: 'insensitive' } } },
    ];
  }

  const [records, total] = await Promise.all([
    prisma.record.findMany({ where, include: recordInclude, orderBy: { date: 'desc' }, skip: (page - 1) * limit, take: limit }),
    prisma.record.count({ where }),
  ]);

  res.json({ success: true, message: 'Records fetched successfully', data: { records, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } } });
});

export const updateRecord = catchAsync(async (req, res) => {
  const record = await prisma.record.findUnique({ where: { id: req.params.id } });
  if (!record) throw ApiError.notFound('Record not found');
  if (record.isDeleted) throw ApiError.badRequest('Cannot update a deleted record');

  if (req.body.categoryId) {
    const category = await prisma.category.findUnique({ where: { id: req.body.categoryId } });
    if (!category) throw ApiError.badRequest('Category not found');
  }

  const updateData = { ...req.body };
  if (req.body.date) updateData.date = new Date(req.body.date);

  const updated = await prisma.record.update({ where: { id: req.params.id }, data: updateData, include: recordInclude });
  res.json({ success: true, message: 'Record updated successfully', data: updated });
});

export const deleteRecord = catchAsync(async (req, res) => {
  const record = await prisma.record.findUnique({ where: { id: req.params.id } });
  if (!record) throw ApiError.notFound('Record not found');
  if (record.isDeleted) throw ApiError.badRequest('Record is already deleted');

  const deleted = await prisma.record.update({
    where: { id: req.params.id },
    data: { isDeleted: true, deletedAt: new Date() },
    include: { category: { select: { id: true, name: true } } },
  });

  res.json({ success: true, message: 'Record deleted successfully', data: deleted });
});
