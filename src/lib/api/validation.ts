import { z } from 'zod';
import { ApiError } from './errors';

function validationError(error: z.ZodError): ApiError {
  return new ApiError(400, 'validation_error', 'Invalid request', z.flattenError(error));
}

/** Parses and validates a JSON body. Throws 400 validation_error on bad JSON or a schema mismatch. */
export async function parseBody<T>(req: Request, schema: z.ZodType<T>): Promise<T> {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    throw new ApiError(400, 'validation_error', 'Request body must be valid JSON');
  }
  const result = schema.safeParse(json);
  if (!result.success) throw validationError(result.error);
  return result.data;
}

/** Validates the query string (as a flat object of strings). Throws 400 validation_error. */
export function parseQuery<T>(req: Request, schema: z.ZodType<T>): T {
  const query = Object.fromEntries(new URL(req.url).searchParams);
  const result = schema.safeParse(query);
  if (!result.success) throw validationError(result.error);
  return result.data;
}

/**
 * Validates a `:id` route param. A bad id should be a 404, not a 500 or 400:
 * `if (!uuidParam.safeParse(id).success) throw new ApiError(404, 'not_found', 'Not found')`.
 */
export const uuidParam: z.ZodString = z
  .string()
  .regex(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i, 'Invalid id');
