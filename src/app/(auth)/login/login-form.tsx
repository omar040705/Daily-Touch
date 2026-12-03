'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { postJson, readApiError, type FieldErrors } from '@/lib/auth/client';
import { loginSchema } from '@/lib/auth/schemas';
import { FormError, FormField } from '../form-field';

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setFieldErrors(z.flattenError(parsed.error).fieldErrors);
      return;
    }
    setFieldErrors({});

    setPending(true);
    try {
      const res = await postJson('/api/auth/login', parsed.data);
      if (!res.ok) {
        const err = await readApiError(res);
        setFieldErrors(err.fieldErrors);
        setFormError(err.message);
        setPending(false);
        return;
      }
      const { hasProfile } = (await res.json()) as { hasProfile: boolean };
      router.push(hasProfile ? '/profile' : '/onboarding');
      router.refresh();
    } catch {
      setFormError('Could not reach the server. Check your connection and try again.');
      setPending(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-display text-3xl font-extrabold uppercase">Log in</CardTitle>
        <CardDescription>Welcome back. Time for your daily touch.</CardDescription>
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
            label="Password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={setPassword}
            error={fieldErrors.password?.[0]}
          />
          <Button type="submit" disabled={pending} className="h-10 w-full font-bold">
            {pending ? 'Logging in…' : 'Log in'}
          </Button>
          <div className="flex justify-between text-sm text-muted-foreground">
            <Link href="/" className="hover:underline">
              ← Back
            </Link>
            <span>
              New here?{' '}
              <Link href="/register" className="font-medium text-foreground hover:underline">
                Register
              </Link>
            </span>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
