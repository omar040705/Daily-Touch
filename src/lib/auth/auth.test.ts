import { describe, expect, it } from 'vitest';
import { ApiError } from '@/lib/api/errors';
import { INVALID_CREDENTIALS_MESSAGE, mapSignInError, mapSignUpError } from './errors';
import { loginSchema, registerSchema } from './schemas';

describe('registerSchema', () => {
  it('accepts a valid body and normalises the email', () => {
    expect(registerSchema.parse({ email: '  Dev@Example.COM ', password: '12345678' })).toEqual({
      email: 'dev@example.com',
      password: '12345678',
    });
  });

  it('rejects a short password and a bad email', () => {
    const result = registerSchema.safeParse({ email: 'nope', password: '1234567' });
    expect(result.success).toBe(false);
    const fields = result.error!.issues.map((i) => i.path[0]);
    expect(fields).toEqual(expect.arrayContaining(['email', 'password']));
  });
});

describe('loginSchema', () => {
  it('accepts any non-empty password', () => {
    expect(loginSchema.safeParse({ email: 'a@b.co', password: 'x' }).success).toBe(true);
  });

  it('rejects a missing password', () => {
    expect(loginSchema.safeParse({ email: 'a@b.co', password: '' }).success).toBe(false);
  });
});

describe('mapSignUpError', () => {
  it('maps an existing email to 409 conflict', () => {
    for (const code of ['user_already_exists', 'email_exists']) {
      const err = mapSignUpError({ code, status: 422, message: 'User already registered' });
      expect(err).toBeInstanceOf(ApiError);
      expect(err).toMatchObject({ status: 409, code: 'conflict' });
    }
  });

  it('maps a weak password to 400 validation_error on the password field', () => {
    const err = mapSignUpError({ code: 'weak_password', status: 422, message: 'Too weak' });
    expect(err).toMatchObject({
      status: 400,
      code: 'validation_error',
      details: { fieldErrors: { password: ['Too weak'] } },
    });
  });

  it('maps rate limits to 429', () => {
    const err = mapSignUpError({ code: 'over_email_send_rate_limit', status: 429, message: 'x' });
    expect(err).toMatchObject({ status: 429, code: 'rate_limited' });
  });

  it('passes unknown errors through so they become a 500', () => {
    const original = { code: 'unexpected_failure', status: 500, message: 'db down' };
    expect(mapSignUpError(original)).toBe(original);
  });
});

describe('mapSignInError', () => {
  it('gives every bad-credential case the same generic 401', () => {
    for (const code of ['invalid_credentials', 'email_not_confirmed', 'user_not_found']) {
      const err = mapSignInError({ code, status: 400, message: `leaky detail: ${code}` });
      expect(err).toBeInstanceOf(ApiError);
      expect(err).toMatchObject({
        status: 401,
        code: 'unauthorized',
        message: INVALID_CREDENTIALS_MESSAGE,
      });
    }
  });

  it('maps rate limits to 429', () => {
    const err = mapSignInError({ code: 'over_request_rate_limit', status: 429, message: 'x' });
    expect(err).toMatchObject({ status: 429, code: 'rate_limited' });
  });

  it('passes server and network errors through so they become a 500', () => {
    const serverError = { status: 500, message: 'boom' };
    const networkError = { message: 'fetch failed' };
    expect(mapSignInError(serverError)).toBe(serverError);
    expect(mapSignInError(networkError)).toBe(networkError);
  });
});
