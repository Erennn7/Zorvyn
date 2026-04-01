import jwt from 'jsonwebtoken';

const TEST_SECRET = 'test-jwt-secret';

export const generateToken = (userId = 'test-user-id', role = 'admin') =>
  jwt.sign({ userId, role }, TEST_SECRET);

export const mockUsers = {
  admin: { id: 'admin-id', name: 'Admin User', email: 'admin@test.com', role: 'admin', status: 'active', createdAt: new Date('2026-01-01'), updatedAt: new Date('2026-01-01') },
  analyst: { id: 'analyst-id', name: 'Analyst User', email: 'analyst@test.com', role: 'analyst', status: 'active', createdAt: new Date('2026-01-01'), updatedAt: new Date('2026-01-01') },
  viewer: { id: 'viewer-id', name: 'Viewer User', email: 'viewer@test.com', role: 'viewer', status: 'active', createdAt: new Date('2026-01-01'), updatedAt: new Date('2026-01-01') },
  inactive: { id: 'inactive-id', name: 'Inactive User', email: 'inactive@test.com', role: 'viewer', status: 'inactive', createdAt: new Date('2026-01-01'), updatedAt: new Date('2026-01-01') },
};

export const mockCategory = { id: 'cat-salary-id', name: 'Salary' };

export const mockRecord = {
  id: 'record-1',
  amount: 5000.00,
  type: 'income',
  date: new Date('2026-03-15'),
  notes: 'March salary',
  isDeleted: false,
  deletedAt: null,
  createdAt: new Date('2026-03-15'),
  updatedAt: new Date('2026-03-15'),
  userId: 'admin-id',
  categoryId: 'cat-salary-id',
  category: { id: 'cat-salary-id', name: 'Salary' },
  user: { id: 'admin-id', name: 'Admin User', email: 'admin@test.com' },
};

export { TEST_SECRET };
