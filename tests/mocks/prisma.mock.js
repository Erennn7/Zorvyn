import { jest } from '@jest/globals';

const mockPrisma = {
  user: { findUnique: jest.fn(), findMany: jest.fn(), create: jest.fn(), update: jest.fn(), count: jest.fn() },
  record: { findUnique: jest.fn(), findMany: jest.fn(), create: jest.fn(), update: jest.fn(), count: jest.fn(), aggregate: jest.fn(), groupBy: jest.fn() },
  category: { findUnique: jest.fn(), findMany: jest.fn(), create: jest.fn(), upsert: jest.fn() },
  $queryRawUnsafe: jest.fn(),
  $disconnect: jest.fn(),
};

jest.unstable_mockModule('../../src/utils/prisma.js', () => ({ default: mockPrisma }));
jest.unstable_mockModule('../../src/config.js', () => ({
  default: {
    port: 3000,
    jwt: { secret: 'test-jwt-secret', expiresIn: '1h' },
    rateLimit: { windowMs: 15 * 60 * 1000, max: 1000 },
  },
}));

export default mockPrisma;
