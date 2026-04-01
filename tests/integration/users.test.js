import { describe, it, expect, jest, beforeEach } from '@jest/globals';
import request from 'supertest';
import mockPrisma from '../mocks/prisma.mock.js';

const { default: app } = await import('../../src/app.js');
const { generateToken, mockUsers } = await import('../helpers.js');

const id = '550e8400-e29b-41d4-a716-446655440000';

describe('Users API', () => {
  beforeEach(() => jest.clearAllMocks());

  describe('GET /api/v1/users', () => {
    it('should return users for admin', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(mockUsers.admin);
      mockPrisma.user.findMany.mockResolvedValue([mockUsers.admin, mockUsers.viewer]);
      mockPrisma.user.count.mockResolvedValue(2);
      const res = await request(app).get('/api/v1/users').set('Authorization', `Bearer ${generateToken('admin-id', 'admin')}`);
      expect(res.status).toBe(200);
      expect(res.body.data.users).toHaveLength(2);
    });

    it('should reject viewer', async () => { mockPrisma.user.findUnique.mockResolvedValue(mockUsers.viewer); expect((await request(app).get('/api/v1/users').set('Authorization', `Bearer ${generateToken('viewer-id', 'viewer')}`)).status).toBe(403); });
    it('should reject unauthenticated', async () => { expect((await request(app).get('/api/v1/users')).status).toBe(401); });
    it('should support pagination', async () => { mockPrisma.user.findUnique.mockResolvedValue(mockUsers.admin); mockPrisma.user.findMany.mockResolvedValue([]); mockPrisma.user.count.mockResolvedValue(0); const res = await request(app).get('/api/v1/users?page=2&limit=5').set('Authorization', `Bearer ${generateToken('admin-id', 'admin')}`); expect(res.status).toBe(200); });
  });

  describe('PATCH /api/v1/users/:id', () => {
    it('should update for admin', async () => {
      mockPrisma.user.findUnique.mockResolvedValueOnce(mockUsers.admin).mockResolvedValueOnce({ ...mockUsers.viewer, id });
      mockPrisma.user.update.mockResolvedValue({ ...mockUsers.viewer, id, role: 'analyst' });
      const res = await request(app).patch(`/api/v1/users/${id}`).set('Authorization', `Bearer ${generateToken('admin-id', 'admin')}`).send({ role: 'analyst' });
      expect(res.status).toBe(200);
      expect(res.body.data.role).toBe('analyst');
    });

    it('should reject empty body', async () => { mockPrisma.user.findUnique.mockResolvedValue(mockUsers.admin); expect((await request(app).patch(`/api/v1/users/${id}`).set('Authorization', `Bearer ${generateToken('admin-id', 'admin')}`).send({})).status).toBe(400); });
    it('should reject bad UUID', async () => { mockPrisma.user.findUnique.mockResolvedValue(mockUsers.admin); expect((await request(app).patch('/api/v1/users/bad').set('Authorization', `Bearer ${generateToken('admin-id', 'admin')}`).send({ role: 'admin' })).status).toBe(400); });
    it('should return 404', async () => { mockPrisma.user.findUnique.mockResolvedValueOnce(mockUsers.admin).mockResolvedValueOnce(null); expect((await request(app).patch(`/api/v1/users/${id}`).set('Authorization', `Bearer ${generateToken('admin-id', 'admin')}`).send({ role: 'analyst' })).status).toBe(404); });
    it('should reject viewer', async () => { mockPrisma.user.findUnique.mockResolvedValue(mockUsers.viewer); expect((await request(app).patch(`/api/v1/users/${id}`).set('Authorization', `Bearer ${generateToken('viewer-id', 'viewer')}`).send({ role: 'analyst' })).status).toBe(403); });
  });
});
