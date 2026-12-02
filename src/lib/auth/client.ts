/** Field errors from a 400 validation_error body (`details` is `z.flattenError(...)`). */
export type FieldErrors = Partial<Record<string, string[]>>;

export type ApiErrorInfo = {
  status: number;
  code: string;
  message: string;
  fieldErrors: FieldErrors;
};

/** Reads the standard `{ error: { code, message, details } }` body from a failed response. */
export async function readApiError(res: Response): Promise<ApiErrorInfo> {
  const fallback = {
    status: res.status,
    code: 'internal_error',
    message: 'Something went wrong. Try again.',
    fieldErrors: {},
  };
  try {
    const body = (await res.json()) as {
      error?: { code?: string; message?: string; details?: { fieldErrors?: FieldErrors } };
    };
    if (!body.error) return fallback;
    return {
      status: res.status,
      code: body.error.code ?? fallback.code,
      message: body.error.message ?? fallback.message,
      fieldErrors: body.error.details?.fieldErrors ?? {},
    };
  } catch {
    return fallback;
  }
}

/** POSTs JSON. Throws nothing on HTTP errors; network failures reject as usual. */
export function postJson(url: string, body: unknown): Promise<Response> {
  return fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
}
