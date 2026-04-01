import { describe, it, expect, jest, beforeEach } from '@jest/globals';
import request from 'supertest';
import mockPrisma from '../mocks/prisma.mock.js';

const { default: app } = await import('../../src/app.js');
const { generateToken, mockUsers, mockCategory } = await import('../helpers.js');

describe('Categories API', () => {
  beforeEach(() => jest.clearAllMocks());

  describe('GET /api/v1/categories', () => {
    it('should return categories', async () => { mockPrisma.user.findUnique.mockResolvedValue(mockUsers.viewer); mockPrisma.category.findMany.mockResolvedValue([{ id: 'c1', name: 'Salary', _count: { records: 5 } }]); const res = await request(app).get('/api/v1/categories').set('Authorization', `Bearer ${generateToken('viewer-id', 'viewer')}`); expect(res.status).toBe(200); expect(res.body.data[0]).toHaveProperty('recordCount'); });
    it('should reject unauthenticated', async () => { expect((await request(app).get('/api/v1/categories')).status).toBe(401); });
  });

  describe('POST /api/v1/categories', () => {
    it('should create for admin', async () => { mockPrisma.user.findUnique.mockResolvedValue(mockUsers.admin); mockPrisma.category.findUnique.mockResolvedValue(null); mockPrisma.category.create.mockResolvedValue({ id: 'new', name: 'Insurance' }); expect((await request(app).post('/api/v1/categories').set('Authorization', `Bearer ${generateToken('admin-id', 'admin')}`).send({ name: 'Insurance' })).status).toBe(201); });
    it('should reject duplicate', async () => { mockPrisma.user.findUnique.mockResolvedValue(mockUsers.admin); mockPrisma.category.findUnique.mockResolvedValue(mockCategory); expect((await request(app).post('/api/v1/categories').set('Authorization', `Bearer ${generateToken('admin-id', 'admin')}`).send({ name: 'Salary' })).status).toBe(400); });
    it('should reject viewer', async () => { mockPrisma.user.findUnique.mockResolvedValue(mockUsers.viewer); expect((await request(app).post('/api/v1/categories').set('Authorization', `Bearer ${generateToken('viewer-id', 'viewer')}`).send({ name: 'Test' })).status).toBe(403); });
    it('should reject empty name', async () => { mockPrisma.user.findUnique.mockResolvedValue(mockUsers.admin); expect((await request(app).post('/api/v1/categories').set('Authorization', `Bearer ${generateToken('admin-id', 'admin')}`).send({ name: '' })).status).toBe(400); });
    it('should reject missing name', async () => { mockPrisma.user.findUnique.mockResolvedValue(mockUsers.admin); expect((await request(app).post('/api/v1/categories').set('Authorization', `Bearer ${generateToken('admin-id', 'admin')}`).send({})).status).toBe(400); });
  });
});
