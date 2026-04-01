import { describe, it, expect, jest, beforeEach } from '@jest/globals';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import mockPrisma from '../mocks/prisma.mock.js';

const { default: app } = await import('../../src/app.js');
const { mockUsers } = await import('../helpers.js');

describe('Auth API', () => {
  beforeEach(() => jest.clearAllMocks());

  describe('POST /api/v1/auth/register', () => {
    it('should register a new user', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);
      mockPrisma.user.create.mockResolvedValue({ id: 'new', name: 'John', email: 'john@example.com', role: 'viewer', status: 'active', createdAt: new Date() });
      const res = await request(app).post('/api/v1/auth/register').send({ name: 'John', email: 'john@example.com', password: 'secure123' });
      expect(res.status).toBe(201);
      expect(res.body.data.email).toBe('john@example.com');
      expect(res.body.data).not.toHaveProperty('password');
    });

    it('should reject duplicate', async () => { mockPrisma.user.findUnique.mockResolvedValue(mockUsers.admin); expect((await request(app).post('/api/v1/auth/register').send({ name: 'T', email: 'admin@test.com', password: 'secure123' })).status).toBe(400); });
    it('should reject missing fields', async () => { expect((await request(app).post('/api/v1/auth/register').send({ email: 't@t.com' })).status).toBe(400); });
    it('should reject bad email', async () => { expect((await request(app).post('/api/v1/auth/register').send({ name: 'T', email: 'bad', password: 'secure123' })).status).toBe(400); });
    it('should reject short password', async () => { expect((await request(app).post('/api/v1/auth/register').send({ name: 'Te', email: 'a@b.com', password: '12' })).status).toBe(400); });
  });

  describe('POST /api/v1/auth/login', () => {
    it('should login and return token', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ ...mockUsers.admin, password: await bcrypt.hash('secure123', 12) });
      const res = await request(app).post('/api/v1/auth/login').send({ email: 'admin@test.com', password: 'secure123' });
      expect(res.status).toBe(200);
      expect(res.body.data.token).toBeDefined();
    });

    it('should reject wrong password', async () => { mockPrisma.user.findUnique.mockResolvedValue({ ...mockUsers.admin, password: await bcrypt.hash('correct', 12) }); expect((await request(app).post('/api/v1/auth/login').send({ email: 'a@t.com', password: 'wrong' })).status).toBe(401); });
    it('should reject non-existent', async () => { mockPrisma.user.findUnique.mockResolvedValue(null); expect((await request(app).post('/api/v1/auth/login').send({ email: 'x@t.com', password: 'x' })).status).toBe(401); });
    it('should reject inactive', async () => { mockPrisma.user.findUnique.mockResolvedValue({ ...mockUsers.inactive, password: await bcrypt.hash('secure123', 12) }); expect((await request(app).post('/api/v1/auth/login').send({ email: 'i@t.com', password: 'secure123' })).status).toBe(403); });
    it('should reject missing credentials', async () => { expect((await request(app).post('/api/v1/auth/login').send({})).status).toBe(400); });
  });
});
