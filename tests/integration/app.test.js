import { describe, it, expect, jest } from '@jest/globals';
import request from 'supertest';

// Need to import mock setup before app
const mockPrisma = { user: { findUnique: jest.fn(), findMany: jest.fn(), create: jest.fn(), update: jest.fn(), count: jest.fn() }, record: { findUnique: jest.fn(), findMany: jest.fn(), create: jest.fn(), update: jest.fn(), count: jest.fn(), aggregate: jest.fn(), groupBy: jest.fn() }, category: { findUnique: jest.fn(), findMany: jest.fn(), create: jest.fn(), upsert: jest.fn() }, $queryRawUnsafe: jest.fn(), $disconnect: jest.fn() };
jest.unstable_mockModule('../../src/utils/prisma.js', () => ({ default: mockPrisma }));
jest.unstable_mockModule('../../src/config.js', () => ({ default: { port: 3000, jwt: { secret: 'test-jwt-secret', expiresIn: '1h' }, rateLimit: { windowMs: 15 * 60 * 1000, max: 1000 } } }));

const { default: app } = await import('../../src/app.js');

describe('App-level', () => {
  it('GET /health should return ok', async () => { const res = await request(app).get('/health'); expect(res.status).toBe(200); expect(res.body.status).toBe('ok'); });
  it('should 404 unknown /api/v1 routes', async () => { const res = await request(app).get('/api/v1/x'); expect(res.status).toBe(404); expect(res.body.message).toBe('Route not found'); });
  it('should 404 non-api routes', async () => { expect((await request(app).get('/random')).status).toBe(404); });
});
