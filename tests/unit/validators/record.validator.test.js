import { describe, it, expect } from '@jest/globals';
import { createRecordSchema, updateRecordSchema, getRecordsSchema } from '../../../src/validators/record.validator.js';

const UUID = '550e8400-e29b-41d4-a716-446655440000';
const valid = { amount: 1000, type: 'income', categoryId: UUID, date: '2026-03-15' };

describe('Record Validators', () => {
  describe('createRecordSchema', () => {
    const parse = (d) => createRecordSchema.body.safeParse(d);
    it('pass valid', () => { expect(parse(valid).success).toBe(true); });
    it('pass with notes', () => { expect(parse({ ...valid, notes: 'Test' }).success).toBe(true); });
    it('pass ISO datetime', () => { expect(parse({ ...valid, date: '2026-03-15T10:30:00.000Z' }).success).toBe(true); });
    it('fail negative amount', () => { expect(parse({ ...valid, amount: -1 }).success).toBe(false); });
    it('fail zero amount', () => { expect(parse({ ...valid, amount: 0 }).success).toBe(false); });
    it('fail invalid type', () => { expect(parse({ ...valid, type: 'x' }).success).toBe(false); });
    it('fail without categoryId', () => { const { categoryId, ...r } = valid; expect(parse(r).success).toBe(false); });
    it('fail bad categoryId', () => { expect(parse({ ...valid, categoryId: 'bad' }).success).toBe(false); });
    it('fail without date', () => { const { date, ...r } = valid; expect(parse(r).success).toBe(false); });
    it('fail long notes', () => { expect(parse({ ...valid, notes: 'a'.repeat(501) }).success).toBe(false); });
  });

  describe('updateRecordSchema', () => {
    it('pass partial', () => { expect(updateRecordSchema.body.safeParse({ amount: 2000 }).success).toBe(true); });
    it('pass multiple', () => { expect(updateRecordSchema.body.safeParse({ amount: 2000, type: 'expense' }).success).toBe(true); });
    it('fail empty', () => { expect(updateRecordSchema.body.safeParse({}).success).toBe(false); });
    it('validate UUID', () => { expect(updateRecordSchema.params.safeParse({ id: UUID }).success).toBe(true); expect(updateRecordSchema.params.safeParse({ id: 'x' }).success).toBe(false); });
  });

  describe('getRecordsSchema', () => {
    it('defaults', () => { expect(getRecordsSchema.query.safeParse({}).data.page).toBe(1); });
    it('pass filters', () => { expect(getRecordsSchema.query.safeParse({ type: 'expense', categoryId: UUID, startDate: '2026-01-01', search: 'x' }).success).toBe(true); });
    it('fail invalid type', () => { expect(getRecordsSchema.query.safeParse({ type: 'x' }).success).toBe(false); });
    it('fail long search', () => { expect(getRecordsSchema.query.safeParse({ search: 'a'.repeat(101) }).success).toBe(false); });
  });
});
