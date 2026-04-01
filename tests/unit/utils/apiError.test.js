import { describe, it, expect } from '@jest/globals';
import ApiError from '../../../src/utils/apiError.js';

describe('ApiError', () => {
  it('should create with status and message', () => {
    const e = new ApiError(400, 'Test');
    expect(e.statusCode).toBe(400);
    expect(e.message).toBe('Test');
    expect(e.name).toBe('ApiError');
    expect(e).toBeInstanceOf(Error);
  });

  it('badRequest()', () => { expect(ApiError.badRequest('Bad').statusCode).toBe(400); });
  it('badRequest() default', () => { expect(ApiError.badRequest().message).toBe('Bad request'); });
  it('unauthorized()', () => { expect(ApiError.unauthorized('No').statusCode).toBe(401); });
  it('forbidden()', () => { expect(ApiError.forbidden('No').statusCode).toBe(403); });
  it('notFound()', () => { expect(ApiError.notFound('Gone').statusCode).toBe(404); });
  it('internal()', () => { const e = ApiError.internal(); expect(e.statusCode).toBe(500); expect(e.message).toBe('Internal server error'); });
});
