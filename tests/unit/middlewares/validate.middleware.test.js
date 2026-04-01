import { describe, it, expect, jest, beforeEach } from '@jest/globals';
import { z } from 'zod';

const { default: validate } = await import('../../../src/middlewares/validate.middleware.js');

describe('Validate Middleware', () => {
  let req, res, next;
  beforeEach(() => { req = { body: {}, query: {}, params: {} }; res = { status: jest.fn().mockReturnThis(), json: jest.fn() }; next = jest.fn(); });

  it('should pass valid data', () => { req.body = { name: 'John' }; validate({ body: z.object({ name: z.string() }) })(req, res, next); expect(next).toHaveBeenCalled(); });
  it('should coerce query params', () => { req.query = { page: '5' }; validate({ query: z.object({ page: z.coerce.number().default(1) }) })(req, res, next); expect(req.query.page).toBe(5); });
  it('should return 400 on failure', () => { req.body = { email: 'bad' }; validate({ body: z.object({ email: z.string().email() }) })(req, res, next); expect(res.status).toHaveBeenCalledWith(400); expect(next).not.toHaveBeenCalled(); });
  it('should validate multiple parts', () => { req.params = { id: 'bad' }; validate({ params: z.object({ id: z.string().uuid() }) })(req, res, next); expect(res.status).toHaveBeenCalledWith(400); });
  it('should pass with no schemas', () => { validate({})(req, res, next); expect(next).toHaveBeenCalled(); });
});
