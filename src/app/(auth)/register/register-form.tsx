'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { postJson, readApiError, type FieldErrors } from '@/lib/auth/client';
import { PASSWORD_MIN_LENGTH, registerSchema } from '@/lib/auth/schemas';
import { FormError, FormField } from '../form-field';

export function RegisterForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);

    const parsed = registerSchema.safeParse({ email, password });
    const errors: FieldErrors = parsed.success ? {} : z.flattenError(parsed.error).fieldErrors;
    if (confirmPassword !== password) errors.confirmPassword = ['Passwords do not match'];
    setFieldErrors(errors);
    if (!parsed.success || errors.confirmPassword) return;

    setPending(true);
    try {
      const res = await postJson('/api/auth/register', parsed.data);
      if (!res.ok) {
        const err = await readApiError(res);
        setFieldErrors(err.fieldErrors);
        setFormError(err.message);
        setPending(false);
        return;
      }
      router.push('/onboarding');
      router.refresh();
    } catch {
      setFormError('Could not reach the server. Check your connection and try again.');
      setPending(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-display text-3xl font-extrabold uppercase">
          Create your account
        </CardTitle>
        <CardDescription>Get your player card and start levelling up.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
          <FormError message={formError} />
          <FormField
            id="email"
            label="Email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={setEmail}
            error={fieldErrors.email?.[0]}
          />
          <FormField
            id="password"
            label={`Password (at least ${PASSWORD_MIN_LENGTH} characters)`}
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={setPassword}
            error={fieldErrors.password?.[0]}
          />
          <FormField
            id="confirmPassword"
            label="Confirm password"
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={setConfirmPassword}
            error={fieldErrors.confirmPassword?.[0]}
          />
          <Button type="submit" disabled={pending} className="h-10 w-full font-bold">
            {pending ? 'Creating account…' : 'Register'}
          </Button>
          <div className="flex justify-between text-sm text-muted-foreground">
            <Link href="/" className="hover:underline">
              ← Back
            </Link>
            <span>
              Have an account?{' '}
              <Link href="/login" className="font-medium text-foreground hover:underline">
                Log in
              </Link>
            </span>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
