// Import from the file, not '@/lib/api': the index also loads the DB client, which this pure
// module (and its tests) doesn't need.
import { ApiError } from '@/lib/api/errors';

/** The parts of a Supabase AuthError we look at. */
export type SupabaseAuthErrorLike = { code?: string; status?: number; message: string };

export const INVALID_CREDENTIALS_MESSAGE = 'Incorrect email or password';

const RATE_LIMIT_CODES = new Set([
  'over_request_rate_limit',
  'over_email_send_rate_limit',
  'over_sms_send_rate_limit',
]);

function rateLimited(): ApiError {
  return new ApiError(429, 'rate_limited', 'Too many attempts. Wait a minute and try again.');
}

/**
 * Maps a Supabase signUp error to an ApiError. Unknown errors (Supabase down, misconfigured keys)
 * are returned as-is so withApi logs them and answers 500.
 */
export function mapSignUpError(error: SupabaseAuthErrorLike): ApiError | SupabaseAuthErrorLike {
  if (error.code === 'user_already_exists' || error.code === 'email_exists') {
    return new ApiError(409, 'conflict', 'A user with this email already exists');
  }
  if (error.code === 'weak_password') {
    return new ApiError(400, 'validation_error', error.message, {
      formErrors: [],
      fieldErrors: { password: [error.message] },
    });
  }
  if (error.code === 'email_address_invalid') {
    return new ApiError(400, 'validation_error', 'Enter a valid email address', {
      formErrors: [],
      fieldErrors: { email: ['Enter a valid email address'] },
    });
  }
  if (error.code && RATE_LIMIT_CODES.has(error.code)) return rateLimited();
  return error;
}

/**
 * Maps a Supabase signInWithPassword error to an ApiError. Any 4xx (wrong password, unknown
 * email, unconfirmed email) gets the same generic 401, so the response never tells a caller
 * whether an email is registered. 5xx and network errors are returned as-is for a 500.
 */
export function mapSignInError(error: SupabaseAuthErrorLike): ApiError | SupabaseAuthErrorLike {
  if (error.code && RATE_LIMIT_CODES.has(error.code)) return rateLimited();
  if (error.status !== undefined && error.status >= 400 && error.status < 500) {
    return new ApiError(401, 'unauthorized', INVALID_CREDENTIALS_MESSAGE);
  }
  return error;
}
