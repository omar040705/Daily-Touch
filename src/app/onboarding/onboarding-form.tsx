'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { POSITIONS, type Position } from '@/lib/constants';
import {
  EXPERIENCE_OPTIONS,
  FREQUENCY_OPTIONS,
  LEVEL_OPTIONS,
  USERNAME_PATTERN,
} from '@/lib/onboarding/options';
import type { Experience, Frequency, Level } from '@/lib/ratings/types';

type FieldErrors = Partial<Record<'username' | 'position' | 'answers', string>>;

const POSITION_ITEMS = Object.fromEntries(POSITIONS.map((p) => [p.value, p.label]));

function RadioGroup<T extends string>({
  name,
  legend,
  options,
  value,
  onChange,
}: {
  name: string;
  legend: string;
  options: readonly { value: T; label: string }[];
  value: T | null;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="mb-2 text-sm font-medium">{legend}</legend>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {options.map((o) => (
          <label
            key={o.value}
            className="flex cursor-pointer items-center justify-center rounded-lg border px-3 py-2 text-center text-sm transition-colors hover:bg-muted has-checked:border-primary has-checked:bg-primary/10 has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
          >
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
              className="sr-only"
            />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function OnboardingForm() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [position, setPosition] = useState<Position | null>(null);
  const [experience, setExperience] = useState<Experience | null>(null);
  const [frequency, setFrequency] = useState<Frequency | null>(null);
  const [level, setLevel] = useState<Level | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [pending, setPending] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const name = username.trim();
    const next: FieldErrors = {};
    if (!USERNAME_PATTERN.test(name)) {
      next.username = '3–20 characters: letters, numbers and underscores';
    }
    if (!position) next.position = 'Choose a position';
    if (!experience || !frequency || !level) next.answers = 'Answer all three questions';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setPending(true);
    try {
      const res = await fetch('/api/profile/onboarding', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ username: name, position, experience, frequency, level }),
      });
      const body = res.ok ? null : await res.json().catch(() => null);
      const code: string | undefined = body?.error?.code;

      // Created, or already onboarded (e.g. in another tab): either way the card is ready.
      if (res.ok || code === 'already_onboarded') {
        router.push('/profile');
        router.refresh();
        return;
      }
      if (res.status === 401) {
        router.push('/login');
        return;
      }
      const usernameError: string | undefined = body?.error?.details?.fieldErrors?.username?.[0];
      if (usernameError) setErrors({ username: usernameError });
      else toast.error(body?.error?.message ?? 'Something went wrong. Try again.');
      setPending(false);
    } catch {
      toast.error('Could not reach the server. Try again.');
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="mt-8 space-y-6">
      <div className="space-y-2">
        <Label htmlFor="username">Username</Label>
        <Input
          id="username"
          name="username"
          autoComplete="username"
          maxLength={20}
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          aria-invalid={errors.username ? true : undefined}
          aria-describedby="username-hint"
        />
        <p
          id="username-hint"
          className={errors.username ? 'text-sm text-destructive' : 'text-sm text-muted-foreground'}
        >
          {errors.username ?? 'Letters, numbers and underscores. Shown on your card in lowercase.'}
        </p>
      </div>

      <div className="space-y-2">
        <Label id="position-label">Position</Label>
        <Select
          items={POSITION_ITEMS}
          value={position}
          onValueChange={(v) => setPosition(v as Position | null)}
        >
          <SelectTrigger
            className="w-full"
            aria-labelledby="position-label"
            aria-invalid={errors.position ? true : undefined}
          >
            <SelectValue placeholder="Choose a position" />
          </SelectTrigger>
          <SelectContent>
            {POSITIONS.map((p) => (
              <SelectItem key={p.value} value={p.value}>
                {p.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.position && <p className="text-sm text-destructive">{errors.position}</p>}
      </div>

      <RadioGroup
        name="experience"
        legend="How long have you been playing?"
        options={EXPERIENCE_OPTIONS}
        value={experience}
        onChange={setExperience}
      />
      <RadioGroup
        name="frequency"
        legend="How often do you train or play?"
        options={FREQUENCY_OPTIONS}
        value={frequency}
        onChange={setFrequency}
      />
      <RadioGroup
        name="level"
        legend="What's the highest level you've played at?"
        options={LEVEL_OPTIONS}
        value={level}
        onChange={setLevel}
      />
      {errors.answers && <p className="text-sm text-destructive">{errors.answers}</p>}

      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? 'Creating your card…' : 'Create my card'}
      </Button>
    </form>
  );
}
