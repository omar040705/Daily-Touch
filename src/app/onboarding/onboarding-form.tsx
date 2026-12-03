'use client';

import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { PlayerCard } from '@/components/player-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CATEGORIES, POSITIONS, type CategorySlug, type Position } from '@/lib/constants';
import {
  EXPERIENCE_OPTIONS,
  FREQUENCY_OPTIONS,
  LEVEL_OPTIONS,
  USERNAME_PATTERN,
} from '@/lib/onboarding/options';
import { toCardStats } from '@/lib/profile/card-stats';
import { toAttributeStats } from '@/lib/profile/stats';
import {
  computeCategoryRatings,
  computeOverall,
  computeStartingRatings,
  computeStartingStars,
} from '@/lib/ratings/math';
import {
  CONFIDENCE_LEVELS,
  STAR_QUESTIONS,
  questionsFor,
  type Answers,
  type Confidence,
  type QuestionId,
} from '@/lib/ratings/questionnaire';
import type { Experience, Frequency, Level } from '@/lib/ratings/types';

type Step = 0 | 1 | 2;
const STEPS = ['About you', 'Your game', 'Your flair'] as const;

type FieldErrors = Partial<Record<'username' | 'position' | 'background' | 'answers', string>>;

function RadioGroup<T extends string | number>({
  name,
  legend,
  options,
  value,
  onChange,
  columns = 'grid-cols-2 sm:grid-cols-4',
  invalid,
}: {
  name: string;
  legend: string;
  options: readonly { value: T; label: string }[];
  value: T | null | undefined;
  onChange: (value: T) => void;
  columns?: string;
  invalid?: boolean;
}) {
  return (
    <fieldset className="space-y-2" aria-invalid={invalid || undefined}>
      <legend className={`mb-2 text-sm font-medium ${invalid ? 'text-destructive' : ''}`}>
        {legend}
      </legend>
      <div className={`grid gap-2 ${columns}`}>
        {options.map((o) => (
          <label
            key={o.value}
            className="flex cursor-pointer items-center justify-center rounded-lg border px-2 py-2 text-center text-sm transition-colors hover:bg-muted has-checked:border-primary has-checked:bg-primary/10 has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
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

function PositionPicker({
  value,
  onChange,
  error,
}: {
  value: Position | null;
  onChange: (p: Position) => void;
  error?: string;
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="mb-2 text-sm font-medium">Position</legend>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {POSITIONS.map((p) => (
          <label
            key={p.value}
            className="flex cursor-pointer flex-col items-center justify-center rounded-lg border px-2 py-2 text-center transition-colors hover:bg-muted has-checked:border-primary has-checked:bg-primary/10 has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
          >
            <input
              type="radio"
              name="position"
              value={p.value}
              checked={value === p.value}
              onChange={() => onChange(p.value)}
              className="sr-only"
            />
            <span className="font-display text-xl leading-none font-black">{p.short}</span>
            <span className="mt-1 text-[11px] text-muted-foreground">{p.label}</span>
          </label>
        ))}
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
    </fieldset>
  );
}

const CONFIDENCE_OPTIONS = CONFIDENCE_LEVELS.map((l) => ({ value: l.value, label: l.label }));
const SECTION_NAME = Object.fromEntries(CATEGORIES.map((c) => [c.slug, c.name])) as Record<
  CategorySlug,
  string
>;

export function OnboardingForm() {
  const router = useRouter();
  const [step, setStep] = useState<Step>(0);
  const [username, setUsername] = useState('');
  const [position, setPosition] = useState<Position | null>(null);
  const [experience, setExperience] = useState<Experience | null>(null);
  const [frequency, setFrequency] = useState<Frequency | null>(null);
  const [level, setLevel] = useState<Level | null>(null);
  const [answers, setAnswers] = useState<Answers>({});
  const [skillMoves, setSkillMoves] = useState<Confidence | null>(null);
  const [weakFoot, setWeakFoot] = useState<Confidence | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [missing, setMissing] = useState<Set<string>>(new Set());
  const [pending, setPending] = useState(false);

  const questions = useMemo(() => (position ? questionsFor(position) : []), [position]);
  const sections = useMemo(() => {
    const out: { slug: CategorySlug; questions: typeof questions }[] = [];
    for (const q of questions) {
      const last = out.at(-1);
      if (last?.slug === q.section) last.questions = [...last.questions, q];
      else out.push({ slug: q.section, questions: [q] });
    }
    return out;
  }, [questions]);

  // Live preview of the card these answers would give. Unanswered questions count as neutral.
  const preview = useMemo(() => {
    if (!position || !experience || !frequency || !level) return null;
    const input = {
      position,
      experience,
      frequency,
      level,
      answers,
      skillMoves: skillMoves ?? 2,
      weakFoot: weakFoot ?? 2,
    } as const;
    const attrs = computeStartingRatings(input);
    const categories = computeCategoryRatings(attrs);
    const stats = toAttributeStats(
      categories,
      attrs.map((a) => ({ ...a, xp: 0 })),
    );
    return {
      overall: computeOverall(position, categories),
      stats: toCardStats(position, stats),
      ...computeStartingStars(input),
    };
  }, [position, experience, frequency, level, answers, skillMoves, weakFoot]);

  function validateStep(current: Step): boolean {
    const next: FieldErrors = {};
    const gaps = new Set<string>();
    if (current === 0) {
      if (!USERNAME_PATTERN.test(username.trim())) {
        next.username = '3–20 characters: letters, numbers and underscores';
      }
      if (!position) next.position = 'Choose a position';
      if (!experience || !frequency || !level) next.background = 'Answer all three questions';
    } else if (current === 1) {
      for (const q of questions) if (!answers[q.id]) gaps.add(q.id);
      if (gaps.size)
        next.answers = `Answer the ${gaps.size} highlighted question${gaps.size > 1 ? 's' : ''}`;
    } else {
      if (!skillMoves) gaps.add('skillMoves');
      if (!weakFoot) gaps.add('weakFoot');
      if (gaps.size) next.answers = 'Answer both questions';
    }
    setErrors(next);
    setMissing(gaps);
    return Object.keys(next).length === 0;
  }

  function goTo(target: Step) {
    if (target > step && !validateStep(step)) return;
    setErrors({});
    setMissing(new Set());
    setStep(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function answer(id: QuestionId, value: Confidence) {
    setAnswers((a) => ({ ...a, [id]: value }));
    setMissing((m) => {
      if (!m.has(id)) return m;
      const copy = new Set(m);
      copy.delete(id);
      return copy;
    });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (step < 2) {
      goTo((step + 1) as Step);
      return;
    }
    if (!validateStep(2)) return;

    setPending(true);
    try {
      // Only send the answers to questions this position is asked.
      const asked = Object.fromEntries(questions.map((q) => [q.id, answers[q.id]]));
      const res = await fetch('/api/profile/onboarding', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          username: username.trim(),
          position,
          experience,
          frequency,
          level,
          answers: asked,
          skillMoves,
          weakFoot,
        }),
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
      if (usernameError) {
        setErrors({ username: usernameError });
        setStep(0);
      } else {
        toast.error(body?.error?.message ?? 'Something went wrong. Try again.');
      }
      setPending(false);
    } catch {
      toast.error('Could not reach the server. Try again.');
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="mt-8 space-y-8">
      <ol className="grid grid-cols-3 gap-2" aria-label="Progress">
        {STEPS.map((label, i) => (
          <li
            key={label}
            aria-current={i === step ? 'step' : undefined}
            className={`border-t-2 pt-2 text-xs font-semibold tracking-[0.1em] uppercase ${
              i <= step ? 'border-primary text-foreground' : 'border-border text-muted-foreground'
            }`}
          >
            {i + 1}. {label}
          </li>
        ))}
      </ol>

      {step === 0 && (
        <div className="space-y-6">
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
              className={
                errors.username ? 'text-sm text-destructive' : 'text-sm text-muted-foreground'
              }
            >
              {errors.username ??
                'Letters, numbers and underscores. Shown on your card in lowercase.'}
            </p>
          </div>

          <PositionPicker value={position} onChange={setPosition} error={errors.position} />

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
            columns="grid-cols-1 sm:grid-cols-3"
          />
          <RadioGroup
            name="level"
            legend="What's the highest level you've played at?"
            options={LEVEL_OPTIONS}
            value={level}
            onChange={setLevel}
          />
          {errors.background && <p className="text-sm text-destructive">{errors.background}</p>}
        </div>
      )}

      {step === 1 && (
        <div className="space-y-8">
          <p className="text-sm text-muted-foreground">
            Be honest: the more confident your answer, the higher those attributes start. Your
            strengths should stand out on the card. Nothing here is locked in; training raises every
            rating later.
          </p>
          {sections.map((section) => (
            <section key={section.slug} className="space-y-5">
              <h2 className="font-display text-2xl font-extrabold uppercase">
                {SECTION_NAME[section.slug]}
              </h2>
              {section.questions.map((q) => (
                <RadioGroup
                  key={q.id}
                  name={q.id}
                  legend={q.prompt}
                  options={CONFIDENCE_OPTIONS}
                  value={answers[q.id]}
                  onChange={(v) => answer(q.id, v)}
                  columns="grid-cols-3 sm:grid-cols-5"
                  invalid={missing.has(q.id)}
                />
              ))}
            </section>
          ))}
          {errors.answers && <p className="text-sm text-destructive">{errors.answers}</p>}
        </div>
      )}

      {step === 2 && (
        <div className="flex flex-wrap-reverse items-start gap-8">
          <div className="min-w-0 flex-[1_1_300px] space-y-6">
            <p className="text-sm text-muted-foreground">
              Skill moves and weak foot are rated out of five stars. You can start with up to four;
              the fifth has to be earned in training.
            </p>
            {STAR_QUESTIONS.map((q) => (
              <RadioGroup
                key={q.id}
                name={q.id}
                legend={q.prompt}
                options={CONFIDENCE_OPTIONS}
                value={q.id === 'skillMoves' ? skillMoves : weakFoot}
                onChange={q.id === 'skillMoves' ? setSkillMoves : setWeakFoot}
                columns="grid-cols-3 sm:grid-cols-5"
                invalid={missing.has(q.id)}
              />
            ))}
            {errors.answers && <p className="text-sm text-destructive">{errors.answers}</p>}
          </div>
          {preview && position && (
            <div className="mx-auto flex flex-none flex-col items-center gap-2">
              <PlayerCard
                username={username.trim().toLowerCase() || 'you'}
                position={position}
                overall={preview.overall}
                photoUrl={null}
                crestUrl={null}
                skillMoves={preview.skillMoves}
                weakFoot={preview.weakFoot}
                stats={preview.stats}
                frameUrl={null}
                size="md"
              />
              <p className="text-xs text-muted-foreground">Your starting card</p>
            </div>
          )}
        </div>
      )}

      <div className="flex gap-3">
        {step > 0 && (
          <Button
            type="button"
            variant="outline"
            onClick={() => goTo((step - 1) as Step)}
            disabled={pending}
          >
            Back
          </Button>
        )}
        <Button type="submit" className="flex-1" disabled={pending}>
          {step < 2 ? 'Next' : pending ? 'Creating your card…' : 'Create my card'}
        </Button>
      </div>
    </form>
  );
}
