import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../utils/prisma.js';
import config from '../config.js';
import ApiError from '../utils/apiError.js';
import catchAsync from '../utils/catchAsync.js';

export const register = catchAsync(async (req, res) => {
  const { name, email, password, role } = req.body;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw ApiError.badRequest('Email is already registered');

  const hashedPassword = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: { name, email, password: hashedPassword, role },
    select: { id: true, name: true, email: true, role: true, status: true, createdAt: true },
  });

  res.status(201).json({ success: true, message: 'User registered successfully', data: user });
});

export const login = catchAsync(async (req, res) => {
  const { email, password } = req.body;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw ApiError.unauthorized('Invalid email or password');
  if (user.status === 'inactive') throw ApiError.forbidden('Account is inactive. Contact an administrator.');

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) throw ApiError.unauthorized('Invalid email or password');

  const token = jwt.sign({ userId: user.id, role: user.role }, config.jwt.secret, { expiresIn: config.jwt.expiresIn });

  res.json({
    success: true,
    message: 'Login successful',
    data: {
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role, status: user.status },
    },
  });
});
