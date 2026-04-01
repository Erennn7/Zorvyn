import { describe, it, expect, jest, beforeEach } from '@jest/globals';
import request from 'supertest';
import mockPrisma from '../mocks/prisma.mock.js';

const { default: app } = await import('../../src/app.js');
const { generateToken, mockUsers, mockRecord, mockCategory } = await import('../helpers.js');

const validCatId = '550e8400-e29b-41d4-a716-446655440001';
const validRecord = { amount: 5000, type: 'income', categoryId: validCatId, date: '2026-03-15', notes: 'Salary' };
const recordId = '550e8400-e29b-41d4-a716-446655440000';

describe('Records API', () => {
  beforeEach(() => jest.clearAllMocks());

  describe('POST /api/v1/records', () => {
    it('should create for admin', async () => { mockPrisma.user.findUnique.mockResolvedValue(mockUsers.admin); mockPrisma.category.findUnique.mockResolvedValue(mockCategory); mockPrisma.record.create.mockResolvedValue(mockRecord); expect((await request(app).post('/api/v1/records').set('Authorization', `Bearer ${generateToken('admin-id', 'admin')}`).send(validRecord)).status).toBe(201); });
    it('should reject viewer', async () => { mockPrisma.user.findUnique.mockResolvedValue(mockUsers.viewer); expect((await request(app).post('/api/v1/records').set('Authorization', `Bearer ${generateToken('viewer-id', 'viewer')}`).send(validRecord)).status).toBe(403); });
    it('should reject negative amount', async () => { mockPrisma.user.findUnique.mockResolvedValue(mockUsers.admin); expect((await request(app).post('/api/v1/records').set('Authorization', `Bearer ${generateToken('admin-id', 'admin')}`).send({ ...validRecord, amount: -1 })).status).toBe(400); });
  });

  describe('GET /api/v1/records', () => {
    it('should return records for viewer', async () => { mockPrisma.user.findUnique.mockResolvedValue(mockUsers.viewer); mockPrisma.record.findMany.mockResolvedValue([mockRecord]); mockPrisma.record.count.mockResolvedValue(1); const res = await request(app).get('/api/v1/records').set('Authorization', `Bearer ${generateToken('viewer-id', 'viewer')}`); expect(res.status).toBe(200); expect(res.body.data.records).toHaveLength(1); });
    it('should support filters', async () => { mockPrisma.user.findUnique.mockResolvedValue(mockUsers.viewer); mockPrisma.record.findMany.mockResolvedValue([]); mockPrisma.record.count.mockResolvedValue(0); expect((await request(app).get('/api/v1/records?type=expense&search=rent').set('Authorization', `Bearer ${generateToken('viewer-id', 'viewer')}`)).status).toBe(200); });
    it('should reject unauthenticated', async () => { expect((await request(app).get('/api/v1/records')).status).toBe(401); });
  });

  describe('PATCH /api/v1/records/:id', () => {
    it('should update for admin', async () => { mockPrisma.user.findUnique.mockResolvedValue(mockUsers.admin); mockPrisma.record.findUnique.mockResolvedValue({ ...mockRecord, id: recordId }); mockPrisma.record.update.mockResolvedValue({ ...mockRecord, id: recordId, amount: 6000 }); expect((await request(app).patch(`/api/v1/records/${recordId}`).set('Authorization', `Bearer ${generateToken('admin-id', 'admin')}`).send({ amount: 6000 })).status).toBe(200); });
    it('should reject deleted record', async () => { mockPrisma.user.findUnique.mockResolvedValue(mockUsers.admin); mockPrisma.record.findUnique.mockResolvedValue({ ...mockRecord, id: recordId, isDeleted: true }); expect((await request(app).patch(`/api/v1/records/${recordId}`).set('Authorization', `Bearer ${generateToken('admin-id', 'admin')}`).send({ amount: 6000 })).status).toBe(400); });
    it('should reject viewer', async () => { mockPrisma.user.findUnique.mockResolvedValue(mockUsers.viewer); expect((await request(app).patch(`/api/v1/records/${recordId}`).set('Authorization', `Bearer ${generateToken('viewer-id', 'viewer')}`).send({ amount: 6000 })).status).toBe(403); });
  });

  describe('DELETE /api/v1/records/:id', () => {
    it('should soft-delete for admin', async () => { mockPrisma.user.findUnique.mockResolvedValue(mockUsers.admin); mockPrisma.record.findUnique.mockResolvedValue({ ...mockRecord, id: recordId }); mockPrisma.record.update.mockResolvedValue({ ...mockRecord, isDeleted: true }); expect((await request(app).delete(`/api/v1/records/${recordId}`).set('Authorization', `Bearer ${generateToken('admin-id', 'admin')}`)).status).toBe(200); });
    it('should reject already deleted', async () => { mockPrisma.user.findUnique.mockResolvedValue(mockUsers.admin); mockPrisma.record.findUnique.mockResolvedValue({ ...mockRecord, id: recordId, isDeleted: true }); expect((await request(app).delete(`/api/v1/records/${recordId}`).set('Authorization', `Bearer ${generateToken('admin-id', 'admin')}`)).status).toBe(400); });
    it('should return 404', async () => { mockPrisma.user.findUnique.mockResolvedValue(mockUsers.admin); mockPrisma.record.findUnique.mockResolvedValue(null); expect((await request(app).delete(`/api/v1/records/${recordId}`).set('Authorization', `Bearer ${generateToken('admin-id', 'admin')}`)).status).toBe(404); });
    it('should reject viewer', async () => { mockPrisma.user.findUnique.mockResolvedValue(mockUsers.viewer); expect((await request(app).delete(`/api/v1/records/${recordId}`).set('Authorization', `Bearer ${generateToken('viewer-id', 'viewer')}`)).status).toBe(403); });
  });
});
