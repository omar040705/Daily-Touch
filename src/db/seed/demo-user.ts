// Creates (or rebuilds) the presentation demo account with ~2.5 months of made-up history.
//   npx tsx src/db/seed/demo-user.ts <local|cloud>
// with DEMO_EMAIL and DEMO_PASSWORD set in the shell or in .env.demo.
// "cloud" loads .env.local.cloud-backup, "local" loads .env.local. Re-running wipes the demo
// profile (and everything that cascades from it) and rebuilds it; the auth user is kept.
import { config } from 'dotenv';

const target = process.argv[2];
if (target !== 'local' && target !== 'cloud') throw new Error('Argument: local or cloud');
config({ path: target === 'cloud' ? '.env.local.cloud-backup' : '.env.local', quiet: true });
// DEMO_EMAIL and DEMO_PASSWORD can live in .env.demo (gitignored) instead of the shell.
config({ path: '.env.demo', quiet: true });

const USERNAME = 'mungai';
const COINS = 7900;
const DAYS_OF_HISTORY = 75;

const RATINGS: Record<string, number> = {
  sprint_speed: 89,
  acceleration: 92,
  strength: 72,
  stamina: 79,
  jumping: 87,
  agility: 92,
  balance: 84,
  work_rate: 65,
  composure: 85,
  concentration: 85,
  decision_making: 87,
  positioning: 85,
  tenacity: 73,
  vision: 89,
  reactions: 91,
  offensive_awareness: 93,
  finishing: 91,
  shot_power: 87,
  long_shots: 88,
  volleys: 73,
  penalties: 75,
  slide_tackling: 53,
  stand_tackling: 51,
  interceptions: 21,
  marking: 17,
  defensive_awareness: 45,
  ball_control: 92,
  dribbling: 93,
  short_passing: 90,
  long_passing: 81,
  crossing: 79,
  free_kick_accuracy: 81,
  heading_accuracy: 77,
  curve: 85,
  diving: 35,
  handling: 30,
  reflexes: 35,
  rush_out: 30,
  aerial_reach: 30,
  distribution: 35,
};

/** Extra pull toward what a winger / attacking mid / striker trains most. */
const FOCUS: Record<string, number> = {
  dribbling: 3,
  ball_control: 2.5,
  finishing: 2.5,
  acceleration: 2,
  sprint_speed: 2,
  agility: 2,
  offensive_awareness: 1.5,
  short_passing: 1.5,
  curve: 1.5,
  long_shots: 1.5,
  crossing: 1.5,
  shot_power: 1.2,
  vision: 1.2,
  reactions: 1.2,
  decision_making: 1.2,
  balance: 1.2,
  composure: 1.2,
  free_kick_accuracy: 1,
};

const DAILY_TITLES = [
  'Complete 3 dribbling drills',
  '100 weak-foot touches against the wall',
  '20 minutes of tight cone dribbling',
  'Hit 30 shots aimed at the far post',
  'Juggle 50 in a row',
  'Take 10 penalties, pick a corner each time',
  '5 sets of first-step sprints',
  '15 minutes of mobility and stretching',
  'Watch 10 minutes of 1v1 winger clips',
  '30 crosses from the byline',
  'Cut inside and curl: 20 reps each side',
  '15 volleys off the rebound wall',
  'Finish 3 shooting drills',
  '50 one-touch passes with my left foot',
  'Practise 2 new skill moves for 15 minutes',
  '10 free kicks over a mannequin wall',
];

const WEEKLY_TITLES = [
  'Complete 20 drills this week',
  'Train on 5 different days',
  'Score in the Sunday league game',
  'Beat my 30 m sprint time',
  'Get an assist in a match',
  'Do every finishing drill at least once',
  'Add a point to Dribbling',
  'Finish 3 hard drills',
  'Win 5 one-v-ones in training',
  'Two long-shot sessions this week',
  'Hit 80% on target in finishing drills',
  'Watch a full match and note winger runs',
];

/**
 * Logged matches. A boost lasts from the match day to 7 days after (docs/decisions.md#boosts-matchday),
 * so every match is at least 8 days old and none is active. Comments name the boost it gave.
 */
const MATCHES = [
  { daysAgo: 68, minutes: 90, goals: 1, assists: 1, shots: 4, dribbles: 6, passes: 31, tackles: 1 }, // mental
  { daysAgo: 55, minutes: 75, goals: 0, assists: 1, shots: 2, dribbles: 7, passes: 27, tackles: 2 }, // technical
  { daysAgo: 41, minutes: 90, goals: 2, assists: 0, shots: 5, dribbles: 5, passes: 24, tackles: 0 }, // mental
  { daysAgo: 30, minutes: 64, goals: 1, assists: 0, shots: 3, dribbles: 4, passes: 19, tackles: 1 }, // shooting
  { daysAgo: 19, minutes: 90, goals: 0, assists: 0, shots: 1, dribbles: 8, passes: 35, tackles: 2 }, // technical
  { daysAgo: 11, minutes: 82, goals: 1, assists: 2, shots: 4, dribbles: 9, passes: 33, tackles: 1 }, // mental
];

// Seeded random so a rebuild gives the same history.
let seed = 426_2026;
function rand() {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const randInt = (min: number, max: number) => min + Math.floor(rand() * (max - min + 1));
function pickDistinct<T>(items: T[], n: number): T[] {
  const copy = [...items];
  const out: T[] = [];
  while (out.length < n && copy.length)
    out.push(copy.splice(Math.floor(rand() * copy.length), 1)[0]);
  return out;
}

async function main() {
  const loginEmail = process.env.DEMO_EMAIL;
  const password = process.env.DEMO_PASSWORD;
  if (!loginEmail || !password) throw new Error('Set DEMO_EMAIL and DEMO_PASSWORD');

  const { createClient } = await import('@supabase/supabase-js');
  const { and, eq, ne } = await import('drizzle-orm');
  const { closeDb, db } = await import('@/db');
  const schema = await import('@/db/schema');
  const { ATTRIBUTES } = await import('@/lib/constants');
  const { computeCategoryRatings, computeOverall, xpToNext } = await import('@/lib/ratings/math');
  const { addDays, startOfWeek, today, toAppDate } = await import('@/lib/dates');

  /** The instant of a wall-clock time in the app time zone (DST-safe: corrects twice). */
  function appInstant(date: string, hour: number, minute: number): Date {
    const hh = String(hour).padStart(2, '0');
    const mm = String(minute).padStart(2, '0');
    const wall = Date.parse(`${date}T${hh}:${mm}:00Z`);
    let guess = wall + 5 * 3600_000;
    for (let i = 0; i < 2; i++) {
      const shown = new Date(guess);
      const time = shown.toLocaleTimeString('en-GB', {
        timeZone: 'America/New_York',
        hour12: false,
      });
      guess += wall - Date.parse(`${toAppDate(shown)}T${time}Z`);
    }
    return new Date(guess);
  }

  try {
    console.log(`[${target}] ${process.env.NEXT_PUBLIC_SUPABASE_URL}`);
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { autoRefreshToken: false, persistSession: false } },
    );

    // Auth user: reuse if present (resetting the password), otherwise create.
    const { data: list, error: listError } = await supabase.auth.admin.listUsers({ perPage: 1000 });
    if (listError) throw listError;
    let userId = list.users.find((u) => u.email === loginEmail)?.id;
    if (userId) {
      const { error } = await supabase.auth.admin.updateUserById(userId, {
        password,
        email_confirm: true,
      });
      if (error) throw error;
      console.log('auth user exists; password reset');
    } else {
      const { data, error } = await supabase.auth.admin.createUser({
        email: loginEmail,
        password,
        email_confirm: true,
      });
      if (error) throw error;
      userId = data.user.id;
      console.log('auth user created');
    }
    const id = userId;

    const [clash] = await db
      .select({ id: schema.profiles.id })
      .from(schema.profiles)
      .where(and(eq(schema.profiles.username, USERNAME), ne(schema.profiles.id, id)));
    if (clash) throw new Error(`Username "${USERNAME}" belongs to another user (${clash.id})`);

    // Ratings, with a random amount of XP toward each next point.
    const attrRows = ATTRIBUTES.map((a) => {
      const rating = RATINGS[a.slug];
      if (rating === undefined) throw new Error(`No rating for ${a.slug}`);
      const need = xpToNext(rating);
      return { userId: id, attributeId: a.id, rating, xp: need ? randInt(0, need - 1) : 0 };
    });
    const categories = computeCategoryRatings(attrRows);
    const overall = computeOverall('left_wing', categories);

    // Drill history, weighted toward the strongest winger attributes.
    const drillRows = await db
      .select({ id: schema.drills.id, attributeId: schema.drills.attributeId })
      .from(schema.drills);
    const slugById = new Map<number, string>(ATTRIBUTES.map((a) => [a.id, a.slug]));
    const weighted = drillRows
      .map((d) => {
        const slug = slugById.get(d.attributeId)!;
        return { id: d.id, w: Math.max(0, RATINGS[slug] - 70) ** 1.5 * (FOCUS[slug] ?? 0.6) };
      })
      .filter((d) => d.w > 0);
    if (weighted.length === 0) throw new Error('No drills in the catalog: run db:seed first');
    const totalW = weighted.reduce((s, d) => s + d.w, 0);
    const pickDrill = () => {
      let r = rand() * totalW;
      for (const d of weighted) if ((r -= d.w) <= 0) return d.id;
      return weighted[weighted.length - 1].id;
    };

    const now = new Date();
    const todayStr = today(now);
    const firstDay = addDays(todayStr, -DAYS_OF_HISTORY);
    const completions: { userId: string; drillId: string; completedAt: Date }[] = [];
    for (let i = 0; i <= DAYS_OF_HISTORY; i++) {
      const day = addDays(firstDay, i);
      const recent = i > DAYS_OF_HISTORY - 12; // an unbroken run over the last 12 days
      if (!recent && rand() < 0.22) continue;
      const count = randInt(2, 6);
      const perDrill = new Map<string, number>();
      // One session a day at a random start time, drills a few minutes apart.
      let minutes = randInt(7 * 60, 19 * 60);
      for (let n = 0; n < count; n++) {
        let drillId = pickDrill();
        for (let tries = 0; (perDrill.get(drillId) ?? 0) >= 3 && tries < 20; tries++) {
          drillId = pickDrill();
        }
        if ((perDrill.get(drillId) ?? 0) >= 3) continue; // DRILL_DAILY_LIMIT
        perDrill.set(drillId, (perDrill.get(drillId) ?? 0) + 1);
        minutes += randInt(6, 18);
        const at = appInstant(day, Math.floor(minutes / 60) % 24, minutes % 60);
        if (at > now) continue;
        completions.push({ userId: id, drillId, completedAt: at });
      }
    }

    // Milestones: past ones are history; today and this week have some still in progress.
    const thisWeek = startOfWeek(todayStr);
    const milestoneRows: {
      userId: string;
      title: string;
      period: 'daily' | 'weekly';
      periodStart: string;
      completed: boolean;
    }[] = [];
    for (let i = 0; i <= DAYS_OF_HISTORY; i++) {
      const day = addDays(firstDay, i);
      const isToday = day === todayStr;
      if (!isToday && rand() < 0.45) continue;
      const titles = pickDistinct(DAILY_TITLES, isToday ? 3 : randInt(1, 3));
      titles.forEach((title, k) =>
        milestoneRows.push({
          userId: id,
          title,
          period: 'daily',
          periodStart: day,
          completed: isToday ? k === 0 : rand() < 0.85,
        }),
      );
    }
    for (let week = startOfWeek(firstDay); week <= thisWeek; week = addDays(week, 7)) {
      const current = week === thisWeek;
      const titles = pickDistinct(WEEKLY_TITLES, current ? 3 : randInt(2, 3));
      titles.forEach((title, k) =>
        milestoneRows.push({
          userId: id,
          title,
          period: 'weekly',
          periodStart: week,
          completed: current ? k === 0 : rand() < 0.75,
        }),
      );
    }

    const matchRows = MATCHES.map((m) => {
      if (m.daysAgo < 8) throw new Error('A match under 8 days old would leave a boost active');
      return {
        userId: id,
        playedOn: addDays(todayStr, -m.daysAgo),
        minutesPlayed: m.minutes,
        goals: m.goals,
        assists: m.assists,
        shotsOnTarget: m.shots,
        dribblesCompleted: m.dribbles,
        passesCompleted: m.passes,
        tacklesWon: m.tackles,
      };
    });

    await db.transaction(async (tx) => {
      // Wipe any previous demo profile; its ratings, drills, milestones and cosmetics cascade.
      await tx.delete(schema.profiles).where(eq(schema.profiles.id, id));
      await tx.insert(schema.profiles).values({
        id,
        username: USERNAME,
        position: 'left_wing',
        coins: COINS,
        overall,
        skillMoves: 5,
        weakFoot: 3,
      });
      await tx.insert(schema.userAttributes).values(attrRows);
      await tx
        .insert(schema.userCategoryRatings)
        .values(
          categories.map((c) => ({ userId: id, categoryId: c.categoryId, rating: c.rating })),
        );
      await tx.insert(schema.drillCompletions).values(completions);
      await tx.insert(schema.milestones).values(milestoneRows);
      await tx.insert(schema.matches).values(matchRows);
    });

    const done = milestoneRows.filter((m) => m.completed).length;
    console.log(
      `demo: ${USERNAME} overall ${overall}, ${COINS} coins, ${completions.length} drill ` +
        `completions (${toAppDate(completions[0].completedAt)} to ` +
        `${toAppDate(completions.at(-1)!.completedAt)}), ${milestoneRows.length} milestones ` +
        `(${done} completed), ${matchRows.length} matches (latest ${matchRows.at(-1)!.playedOn})`,
    );
  } finally {
    await closeDb();
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
