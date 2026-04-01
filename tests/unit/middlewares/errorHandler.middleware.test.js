import { describe, it, expect, jest, beforeEach, afterEach } from '@jest/globals';
import ApiError from '../../../src/utils/apiError.js';

const { default: errorHandler } = await import('../../../src/middlewares/errorHandler.middleware.js');

describe('Error Handler', () => {
  let res;
  beforeEach(() => { res = { status: jest.fn().mockReturnThis(), json: jest.fn() }; jest.spyOn(console, 'error').mockImplementation(() => {}); });
  afterEach(() => { console.error.mockRestore(); });

  it('should handle ApiError', () => { errorHandler(ApiError.badRequest('Bad'), {}, res, jest.fn()); expect(res.status).toHaveBeenCalledWith(400); });
  it('should handle P2002', () => { errorHandler({ name: 'P', code: 'P2002', meta: { target: ['email'] } }, {}, res, jest.fn()); expect(res.status).toHaveBeenCalledWith(409); });
  it('should handle P2025', () => { errorHandler({ name: 'P', code: 'P2025' }, {}, res, jest.fn()); expect(res.status).toHaveBeenCalledWith(404); });
  it('should handle unknown', () => { errorHandler(new Error('boom'), {}, res, jest.fn()); expect(res.status).toHaveBeenCalledWith(500); });
});
