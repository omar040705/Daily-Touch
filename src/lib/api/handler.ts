import { ApiError, errorResponse } from './errors';

/**
 * Wraps a route handler: an ApiError becomes its JSON error body, anything else is logged and
 * becomes a generic 500 internal_error.
 */
export function withApi<C>(
  handler: (req: Request, ctx: C) => Promise<Response>,
): (req: Request, ctx: C) => Promise<Response> {
  return async (req, ctx) => {
    try {
      return await handler(req, ctx);
    } catch (err) {
      if (err instanceof ApiError) {
        return errorResponse(err.status, err.code, err.message, err.details);
      }
      console.error(`[api] ${req.method} ${new URL(req.url).pathname}`, err);
      return errorResponse(500, 'internal_error', 'Something went wrong');
    }
  };
}
