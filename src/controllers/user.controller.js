import prisma from '../utils/prisma.js';
import ApiError from '../utils/apiError.js';
import catchAsync from '../utils/catchAsync.js';

const userSelect = { id: true, name: true, email: true, role: true, status: true, createdAt: true, updatedAt: true };

export const getUsers = catchAsync(async (req, res) => {
  const { role, status, page, limit } = req.query;
  const where = {};
  if (role) where.role = role;
  if (status) where.status = status;

  const [users, total] = await Promise.all([
    prisma.user.findMany({ where, select: userSelect, orderBy: { createdAt: 'desc' }, skip: (page - 1) * limit, take: limit }),
    prisma.user.count({ where }),
  ]);

  res.json({ success: true, message: 'Users fetched successfully', data: { users, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } } });
});

export const updateUser = catchAsync(async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.params.id } });
  if (!user) throw ApiError.notFound('User not found');

  const updated = await prisma.user.update({ where: { id: req.params.id }, data: req.body, select: userSelect });
  res.json({ success: true, message: 'User updated successfully', data: updated });
});
