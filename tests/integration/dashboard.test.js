import { describe, it, expect, jest, beforeEach } from '@jest/globals';
import request from 'supertest';
import mockPrisma from '../mocks/prisma.mock.js';

const { default: app } = await import('../../src/app.js');
const { generateToken, mockUsers, mockRecord } = await import('../helpers.js');

const setupMocks = () => {
  mockPrisma.record.aggregate.mockResolvedValueOnce({ _sum: { amount: 13300 } }).mockResolvedValueOnce({ _sum: { amount: 2925 } });
  mockPrisma.record.groupBy.mockResolvedValue([{ categoryId: 'c1', type: 'income', _sum: { amount: 10000 } }]);
  mockPrisma.category.findMany.mockResolvedValue([{ id: 'c1', name: 'Salary' }]);
  mockPrisma.record.findMany.mockResolvedValue([mockRecord]);
  mockPrisma.$queryRawUnsafe.mockResolvedValue([{ month: '2026-03', type: 'income', total: 2500 }]);
};

describe('Dashboard API', () => {
  beforeEach(() => jest.clearAllMocks());

  describe('GET /api/v1/dashboard/summary', () => {
    it('should return summary for admin', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(mockUsers.admin);
      setupMocks();
      const res = await request(app).get('/api/v1/dashboard/summary').set('Authorization', `Bearer ${generateToken('admin-id', 'admin')}`);
      expect(res.status).toBe(200);
      expect(res.body.data.totalIncome).toBe(13300);
      expect(res.body.data.netBalance).toBe(10375);
      expect(res.body.data.categoryBreakdown).toBeDefined();
      expect(res.body.data.monthlyBreakdown).toBeDefined();
    });

    it('should work for viewer', async () => { mockPrisma.user.findUnique.mockResolvedValue(mockUsers.viewer); setupMocks(); expect((await request(app).get('/api/v1/dashboard/summary').set('Authorization', `Bearer ${generateToken('viewer-id', 'viewer')}`)).status).toBe(200); });
    it('should work for analyst', async () => { mockPrisma.user.findUnique.mockResolvedValue(mockUsers.analyst); setupMocks(); expect((await request(app).get('/api/v1/dashboard/summary').set('Authorization', `Bearer ${generateToken('analyst-id', 'analyst')}`)).status).toBe(200); });

    it('should handle zero records', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(mockUsers.admin);
      mockPrisma.record.aggregate.mockResolvedValueOnce({ _sum: { amount: null } }).mockResolvedValueOnce({ _sum: { amount: null } });
      mockPrisma.record.groupBy.mockResolvedValue([]);
      mockPrisma.category.findMany.mockResolvedValue([]);
      mockPrisma.record.findMany.mockResolvedValue([]);
      mockPrisma.$queryRawUnsafe.mockResolvedValue([]);
      const res = await request(app).get('/api/v1/dashboard/summary').set('Authorization', `Bearer ${generateToken('admin-id', 'admin')}`);
      expect(res.body.data.totalIncome).toBe(0);
      expect(res.body.data.netBalance).toBe(0);
    });

    it('should reject unauthenticated', async () => { expect((await request(app).get('/api/v1/dashboard/summary')).status).toBe(401); });
    it('should reject inactive', async () => { mockPrisma.user.findUnique.mockResolvedValue(mockUsers.inactive); expect((await request(app).get('/api/v1/dashboard/summary').set('Authorization', `Bearer ${generateToken('inactive-id', 'viewer')}`)).status).toBe(403); });
  });
});
