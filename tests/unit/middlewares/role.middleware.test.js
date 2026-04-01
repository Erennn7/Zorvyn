import { describe, it, expect, jest, beforeEach } from '@jest/globals';

const { default: authorize } = await import('../../../src/middlewares/role.middleware.js');

describe('Role Middleware', () => {
  let next;
  beforeEach(() => { next = jest.fn(); });

  it('should pass allowed role', () => { authorize('admin')({ user: { role: 'admin' } }, {}, next); expect(next).toHaveBeenCalledWith(); });
  it('should pass viewer when allowed', () => { authorize('viewer', 'admin')({ user: { role: 'viewer' } }, {}, next); expect(next).toHaveBeenCalledWith(); });
  it('should reject unauthorized', () => { authorize('admin')({ user: { role: 'viewer' } }, {}, next); expect(next).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 403 })); });
  it('should reject analyst from admin-only', () => { authorize('admin')({ user: { role: 'analyst' } }, {}, next); expect(next).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 403 })); });
  it('should reject missing user', () => { authorize('admin')({}, {}, next); expect(next).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 401 })); });
});
