import { describe, it, expect } from '@jest/globals';
import { updateUserSchema, getUsersSchema } from '../../../src/validators/user.validator.js';

const UUID = '550e8400-e29b-41d4-a716-446655440000';

describe('User Validators', () => {
  describe('updateUserSchema', () => {
    it('pass UUID', () => { expect(updateUserSchema.params.safeParse({ id: UUID }).success).toBe(true); });
    it('fail bad UUID', () => { expect(updateUserSchema.params.safeParse({ id: 'bad' }).success).toBe(false); });
    it('pass role', () => { expect(updateUserSchema.body.safeParse({ role: 'analyst' }).success).toBe(true); });
    it('pass status', () => { expect(updateUserSchema.body.safeParse({ status: 'inactive' }).success).toBe(true); });
    it('pass multiple', () => { expect(updateUserSchema.body.safeParse({ name: 'New', role: 'admin' }).success).toBe(true); });
    it('fail empty', () => { expect(updateUserSchema.body.safeParse({}).success).toBe(false); });
    it('fail bad role', () => { expect(updateUserSchema.body.safeParse({ role: 'x' }).success).toBe(false); });
    it('fail bad status', () => { expect(updateUserSchema.body.safeParse({ status: 'x' }).success).toBe(false); });
  });

  describe('getUsersSchema', () => {
    it('defaults', () => { const r = getUsersSchema.query.safeParse({}); expect(r.data.page).toBe(1); expect(r.data.limit).toBe(10); });
    it('role filter', () => { expect(getUsersSchema.query.safeParse({ role: 'viewer' }).success).toBe(true); });
    it('coerces', () => { expect(getUsersSchema.query.safeParse({ page: '2', limit: '25' }).data.page).toBe(2); });
    it('fail limit > 100', () => { expect(getUsersSchema.query.safeParse({ limit: '200' }).success).toBe(false); });
    it('fail negative page', () => { expect(getUsersSchema.query.safeParse({ page: '-1' }).success).toBe(false); });
  });
});
