import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { ApiError } from './errors';
import { withApi } from './handler';
import { parseBody, parseQuery, uuidParam } from './validation';

const req = (body?: string, url = 'http://test/api/x') =>
  new Request(url, { method: 'POST', body, headers: { 'content-type': 'application/json' } });

describe('withApi', () => {
  it('passes a successful response through', async () => {
    const handler = withApi(async () => Response.json({ ok: true }, { status: 201 }));
    const res = await handler(req(), {});
    expect(res.status).toBe(201);
    expect(await res.json()).toEqual({ ok: true });
  });

  it('turns an ApiError into the standard error body', async () => {
    const handler = withApi(async () => {
      throw new ApiError(409, 'insufficient_coins', 'Not enough coins', { need: 5 });
    });
    const res = await handler(req(), {});
    expect(res.status).toBe(409);
    expect(await res.json()).toEqual({
      error: { code: 'insufficient_coins', message: 'Not enough coins', details: { need: 5 } },
    });
  });

  it('turns anything else into a generic 500 and logs it', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const handler = withApi(async () => {
      throw new Error('secret db detail');
    });
    const res = await handler(req(), {});
    expect(res.status).toBe(500);
    const body = await res.json();
    expect(body.error.code).toBe('internal_error');
    expect(JSON.stringify(body)).not.toContain('secret');
    expect(log).toHaveBeenCalled();
    log.mockRestore();
  });
});

describe('parseBody', () => {
  const schema = z.object({ name: z.string().min(1) });

  it('returns the parsed body', async () => {
    await expect(parseBody(req('{"name":"a"}'), schema)).resolves.toEqual({ name: 'a' });
  });

  it('throws 400 validation_error with flattened details', async () => {
    const err = await parseBody(req('{"name":""}'), schema).catch((e) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err.status).toBe(400);
    expect(err.code).toBe('validation_error');
    expect(err.details.fieldErrors.name).toBeDefined();
  });

  it('throws 400 on invalid JSON', async () => {
    const err = await parseBody(req('{nope'), schema).catch((e) => e);
    expect(err.status).toBe(400);
    expect(err.code).toBe('validation_error');
  });
});

describe('parseQuery', () => {
  const schema = z.object({ category: z.enum(['physical', 'mental']).optional() });

  it('parses the query string', () => {
    expect(parseQuery(req(undefined, 'http://t/api?category=mental'), schema)).toEqual({
      category: 'mental',
    });
  });

  it('throws 400 for a bad value', () => {
    expect(() => parseQuery(req(undefined, 'http://t/api?category=nope'), schema)).toThrow(
      ApiError,
    );
  });
});

describe('uuidParam', () => {
  it('accepts uuids and rejects anything else', () => {
    expect(uuidParam.safeParse('3f1c2a9e-8b7d-4c6e-9a5b-1d2e3f4a5b6c').success).toBe(true);
    expect(uuidParam.safeParse('123').success).toBe(false);
    expect(uuidParam.safeParse("1' or 1=1").success).toBe(false);
  });
});
