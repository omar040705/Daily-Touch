'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { ActiveBoost } from '@/lib/boosts';
import { categoryName, formatShortDate } from '@/lib/matches/rules';
import { MATCH_STAT_MAX } from '@/lib/matches/schemas';
import type { CreateMatchResult, MatchDto } from '@/lib/matches/types';

type StatKey = keyof typeof MATCH_STAT_MAX;

const OUTFIELD_FIELDS: { key: StatKey; label: string }[] = [
  { key: 'minutesPlayed', label: 'Minutes played' },
  { key: 'goals', label: 'Goals' },
  { key: 'assists', label: 'Assists' },
  { key: 'shotsOnTarget', label: 'Shots on target' },
  { key: 'dribblesCompleted', label: 'Dribbles completed' },
  { key: 'passesCompleted', label: 'Passes completed' },
  { key: 'tacklesWon', label: 'Tackles won' },
];

type FieldErrors = Partial<Record<string, string[]>>;

/** Numbers are kept as strings while typing, so a field can be cleared. */
type FormState = { playedOn: string; cleanSheet: boolean } & Record<StatKey, string>;

function initialState(match: MatchDto | undefined, today: string): FormState {
  const s = (n: number | undefined) => String(n ?? 0);
  return {
    playedOn: match?.playedOn ?? today,
    minutesPlayed: s(match?.minutesPlayed),
    goals: s(match?.goals),
    assists: s(match?.assists),
    shotsOnTarget: s(match?.shotsOnTarget),
    dribblesCompleted: s(match?.dribblesCompleted),
    passesCompleted: s(match?.passesCompleted),
    tacklesWon: s(match?.tacklesWon),
    saves: s(match?.saves),
    cleanSheet: match?.cleanSheet ?? false,
  };
}

function boostEarnedMessage(boost: ActiveBoost | null): string {
  return boost
    ? `You earned: ${categoryName(boost.categorySlug)} boost until ${formatShortDate(boost.expiresOn)}`
    : 'No boost this time';
}

export function MatchForm({
  today,
  isGoalkeeper,
  match,
}: {
  /** Today in the app time zone: the default and the latest allowed date. */
  today: string;
  isGoalkeeper: boolean;
  /** Set when editing; the form then PATCHes this match. */
  match?: MatchDto;
}) {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(() => initialState(match, today));
  const [playedInGoal, setPlayedInGoal] = useState(
    isGoalkeeper || (match ? match.saves > 0 || match.cleanSheet : false),
  );
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [created, setCreated] = useState<CreateMatchResult | null>(null);
  const showGoalkeeping = isGoalkeeper || playedInGoal;

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setErrors({});
    const body = {
      playedOn: form.playedOn,
      ...Object.fromEntries(OUTFIELD_FIELDS.map(({ key }) => [key, Number(form[key])])),
      // Without the goalkeeping section, the match has no saves or clean sheet.
      saves: showGoalkeeping ? Number(form.saves) : 0,
      cleanSheet: showGoalkeeping ? form.cleanSheet : false,
    };
    try {
      const res = await fetch(match ? `/api/matches/${match.id}` : '/api/matches', {
        method: match ? 'PATCH' : 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      });
      const json = await res.json().catch(() => null);
      if (res.status === 401) {
        router.push('/login');
        return;
      }
      if (!res.ok) {
        setErrors(json?.error?.details?.fieldErrors ?? {});
        toast.error(json?.error?.message ?? 'Something went wrong. Try again.');
        return;
      }
      if (match) {
        toast.success('Match updated');
        router.push(`/matchday/${match.id}`);
        router.refresh();
      } else {
        const result = json as CreateMatchResult;
        setCreated(result);
        toast.success(boostEarnedMessage(result.boostEarned));
        router.refresh();
      }
    } catch {
      toast.error('Could not reach the server. Try again.');
    } finally {
      setPending(false);
    }
  }

  if (created) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Match logged</CardTitle>
          <CardDescription>{formatShortDate(created.match.playedOn)}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p role="status" className="text-lg font-medium">
            {created.boostEarned ? '⚡ ' : ''}
            {boostEarnedMessage(created.boostEarned)}
          </p>
          {created.boostEarned && (
            <p className="text-sm text-muted-foreground">
              {categoryName(created.boostEarned.categorySlug)} drills give ×
              {created.boostEarned.multiplier} XP until then.
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <Link href="/matchday" className={buttonVariants()}>
              Back to Matchday
            </Link>
            <Link
              href={`/matchday/${created.match.id}`}
              className={buttonVariants({ variant: 'outline' })}
            >
              View match
            </Link>
            {created.boostEarned && (
              <Link
                href={`/training?category=${created.boostEarned.categorySlug}`}
                className={buttonVariants({ variant: 'outline' })}
              >
                Train {categoryName(created.boostEarned.categorySlug)}
              </Link>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  const error = (key: string) =>
    errors[key]?.length ? (
      <p id={`${key}-error`} className="text-sm text-destructive">
        {errors[key]![0]}
      </p>
    ) : null;

  const numberField = (key: StatKey, label: string) => (
    <div key={key} className="space-y-1.5">
      <Label htmlFor={key}>{label}</Label>
      <Input
        id={key}
        type="number"
        inputMode="numeric"
        required
        min={0}
        max={MATCH_STAT_MAX[key]}
        step={1}
        value={form[key]}
        onChange={(e) => set(key, e.target.value)}
        aria-invalid={errors[key] ? true : undefined}
        aria-describedby={errors[key] ? `${key}-error` : undefined}
      />
      {error(key)}
    </div>
  );

  return (
    <form onSubmit={submit} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Match</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5 sm:max-w-xs">
            <Label htmlFor="playedOn">Date</Label>
            <Input
              id="playedOn"
              type="date"
              required
              max={today}
              value={form.playedOn}
              onChange={(e) => set('playedOn', e.target.value)}
              aria-invalid={errors.playedOn ? true : undefined}
              aria-describedby={errors.playedOn ? 'playedOn-error' : undefined}
            />
            {error('playedOn')}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {OUTFIELD_FIELDS.map(({ key, label }) => numberField(key, label))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Goalkeeping</CardTitle>
          {!isGoalkeeper && (
            <CardDescription>
              <label className="flex items-center gap-2 text-sm text-foreground">
                <input
                  type="checkbox"
                  className="size-4 accent-primary"
                  checked={playedInGoal}
                  onChange={(e) => setPlayedInGoal(e.target.checked)}
                />
                Played in goal?
              </label>
            </CardDescription>
          )}
        </CardHeader>
        {showGoalkeeping && (
          <CardContent className="space-y-4">
            <div className="sm:max-w-xs">{numberField('saves', 'Saves')}</div>
            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                className="size-4 accent-primary"
                checked={form.cleanSheet}
                onChange={(e) => set('cleanSheet', e.target.checked)}
              />
              Clean sheet
            </label>
            <p className="text-xs text-muted-foreground">
              A clean sheet counts toward a boost only with 60+ minutes played.
            </p>
          </CardContent>
        )}
      </Card>

      <div className="flex flex-wrap gap-2">
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? 'Saving…' : match ? 'Save changes' : 'Log match'}
        </Button>
        <Link
          href={match ? `/matchday/${match.id}` : '/matchday'}
          className={buttonVariants({ variant: 'outline', size: 'lg' })}
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
