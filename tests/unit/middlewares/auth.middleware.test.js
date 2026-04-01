import { describe, it, expect, jest, beforeEach } from '@jest/globals';
import jwt from 'jsonwebtoken';

const TEST_SECRET = 'test-jwt-secret';
const mockPrisma = { user: { findUnique: jest.fn() } };

jest.unstable_mockModule('../../../src/utils/prisma.js', () => ({ default: mockPrisma }));
jest.unstable_mockModule('../../../src/config.js', () => ({ default: { jwt: { secret: TEST_SECRET, expiresIn: '1h' } } }));

const { default: authenticate } = await import('../../../src/middlewares/auth.middleware.js');

const activeUser = { id: 'user-123', name: 'Test', email: 'test@example.com', role: 'viewer', status: 'active', createdAt: new Date() };

describe('Auth Middleware', () => {
  let req, res, next;
  beforeEach(() => { req = { headers: {} }; res = { status: jest.fn().mockReturnThis(), json: jest.fn() }; next = jest.fn(); jest.clearAllMocks(); });

  it('should attach user for valid token', async () => {
    req.headers.authorization = `Bearer ${jwt.sign({ userId: 'user-123' }, TEST_SECRET)}`;
    mockPrisma.user.findUnique.mockResolvedValue(activeUser);
    await authenticate(req, res, next);
    expect(next).toHaveBeenCalledWith();
    expect(req.user).toEqual(activeUser);
  });

  it('should reject missing header', async () => { await authenticate(req, res, next); expect(next).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 401 })); });
  it('should reject non-Bearer', async () => { req.headers.authorization = 'Basic abc'; await authenticate(req, res, next); expect(next).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 401 })); });
  it('should reject invalid token', async () => { req.headers.authorization = 'Bearer bad.token'; await authenticate(req, res, next); expect(next).toHaveBeenCalledWith(expect.objectContaining({ message: 'Invalid token' })); });

  it('should reject unknown user', async () => {
    req.headers.authorization = `Bearer ${jwt.sign({ userId: 'ghost' }, TEST_SECRET)}`;
    mockPrisma.user.findUnique.mockResolvedValue(null);
    await authenticate(req, res, next);
    expect(next).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 401 }));
  });

  it('should reject inactive user', async () => {
    req.headers.authorization = `Bearer ${jwt.sign({ userId: 'user-123' }, TEST_SECRET)}`;
    mockPrisma.user.findUnique.mockResolvedValue({ ...activeUser, status: 'inactive' });
    await authenticate(req, res, next);
    expect(next).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 403 }));
  });

  it('should reject expired token', async () => {
    req.headers.authorization = `Bearer ${jwt.sign({ userId: 'user-123' }, TEST_SECRET, { expiresIn: '0s' })}`;
    await new Promise((r) => setTimeout(r, 100));
    await authenticate(req, res, next);
    expect(next).toHaveBeenCalledWith(expect.objectContaining({ message: 'Token expired' }));
  });
});
