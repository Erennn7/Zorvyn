import { describe, it, expect } from '@jest/globals';
import { registerSchema, loginSchema } from '../../../src/validators/auth.validator.js';

describe('Auth Validators', () => {
  describe('registerSchema', () => {
    const parse = (d) => registerSchema.body.safeParse(d);
    it('should pass valid', () => { const r = parse({ name: 'John', email: 'j@x.com', password: 'secure123' }); expect(r.success).toBe(true); expect(r.data.role).toBe('viewer'); });
    it('should pass with role', () => { expect(parse({ name: 'Admin', email: 'a@b.com', password: 'secure123', role: 'admin' }).data.role).toBe('admin'); });
    it('should lowercase email', () => { expect(parse({ name: 'Test', email: 'J@X.COM', password: 'secure123' }).data.email).toBe('j@x.com'); });
    it('should trim name', () => { expect(parse({ name: '  John  ', email: 'a@b.com', password: 'secure123' }).data.name).toBe('John'); });
    it('should fail without name', () => { expect(parse({ email: 'a@b.com', password: '123456' }).success).toBe(false); });
    it('should fail short name', () => { expect(parse({ name: 'A', email: 'a@b.com', password: '123456' }).success).toBe(false); });
    it('should fail bad email', () => { expect(parse({ name: 'Te', email: 'bad', password: '123456' }).success).toBe(false); });
    it('should fail without password', () => { expect(parse({ name: 'Te', email: 'a@b.com' }).success).toBe(false); });
    it('should fail short password', () => { expect(parse({ name: 'Te', email: 'a@b.com', password: '12' }).success).toBe(false); });
    it('should fail invalid role', () => { expect(parse({ name: 'Te', email: 'a@b.com', password: '123456', role: 'x' }).success).toBe(false); });
  });

  describe('loginSchema', () => {
    const parse = (d) => loginSchema.body.safeParse(d);
    it('should pass', () => { expect(parse({ email: 'a@b.com', password: 'p' }).success).toBe(true); });
    it('should fail without email', () => { expect(parse({ password: 'p' }).success).toBe(false); });
    it('should fail without password', () => { expect(parse({ email: 'a@b.com' }).success).toBe(false); });
    it('should fail bad email', () => { expect(parse({ email: 'bad', password: 'p' }).success).toBe(false); });
  });
});
