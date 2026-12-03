// Drizzle schema. Source of truth: docs/schema.md. Frozen after T0: changes need their own PR
// that updates docs/schema.md and adds one new migration.
import { sql } from 'drizzle-orm';
import {
  boolean,
  check,
  date,
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  smallint,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';
import { authUsers } from 'drizzle-orm/supabase';
import { POSITIONS } from '../lib/constants';

const positionValues = POSITIONS.map((p) => p.value) as [
  (typeof POSITIONS)[number]['value'],
  ...(typeof POSITIONS)[number]['value'][],
];

export const positionEnum = pgEnum('position_enum', positionValues);
export const periodEnum = pgEnum('period_enum', ['daily', 'weekly']);

// ---------- Reference tables ----------

export const statCategories = pgTable('stat_categories', {
  id: smallint('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
}).enableRLS();

export const attributes = pgTable('attributes', {
  id: smallint('id').primaryKey(),
  categoryId: smallint('category_id')
    .notNull()
    .references(() => statCategories.id, { onDelete: 'restrict' }),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
}).enableRLS();

export const drills = pgTable(
  'drills',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    attributeId: smallint('attribute_id')
      .notNull()
      .references(() => attributes.id, { onDelete: 'restrict' }),
    name: text('name').notNull().unique(),
    description: text('description').notNull(),
    points: smallint('points').notNull(),
    coinReward: integer('coin_reward').notNull(),
  },
  (t) => [
    index('drills_attribute_id_idx').on(t.attributeId),
    check('drills_points_check', sql`${t.points} > 0`),
    check('drills_coin_reward_check', sql`${t.coinReward} >= 0`),
  ],
).enableRLS();

export const cosmetics = pgTable(
  'cosmetics',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    name: text('name').notNull().unique(),
    priceCoins: integer('price_coins').notNull(),
    assetPath: text('asset_path').notNull(),
  },
  (t) => [check('cosmetics_price_coins_check', sql`${t.priceCoins} >= 0`)],
).enableRLS();

// ---------- User tables ----------

export const profiles = pgTable(
  'profiles',
  {
    id: uuid('id')
      .primaryKey()
      .references(() => authUsers.id, { onDelete: 'cascade' }),
    username: text('username').notNull().unique(),
    position: positionEnum('position').notNull(),
    coins: integer('coins').notNull().default(0),
    overall: smallint('overall').notNull(),
    equippedCosmeticId: uuid('equipped_cosmetic_id').references(() => cosmetics.id, {
      onDelete: 'set null',
    }),
    photoPath: text('photo_path'),
    crestPath: text('crest_path'),
    skillMoves: smallint('skill_moves').notNull().default(2),
    weakFoot: smallint('weak_foot').notNull().default(2),
  },
  (t) => [
    check('profiles_username_check', sql`${t.username} ~ '^[a-z0-9_]{3,20}$'`),
    check('profiles_coins_check', sql`${t.coins} >= 0`),
    check('profiles_overall_check', sql`${t.overall} between 1 and 99`),
    check('profiles_skill_moves_check', sql`${t.skillMoves} between 1 and 5`),
    check('profiles_weak_foot_check', sql`${t.weakFoot} between 1 and 5`),
  ],
).enableRLS();

export const userCategoryRatings = pgTable(
  'user_category_ratings',
  {
    userId: uuid('user_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    categoryId: smallint('category_id')
      .notNull()
      .references(() => statCategories.id),
    rating: smallint('rating').notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.userId, t.categoryId] }),
    check('user_category_ratings_rating_check', sql`${t.rating} between 1 and 99`),
  ],
).enableRLS();

export const userAttributes = pgTable(
  'user_attributes',
  {
    userId: uuid('user_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    attributeId: smallint('attribute_id')
      .notNull()
      .references(() => attributes.id),
    rating: smallint('rating').notNull(),
    xp: integer('xp').notNull().default(0),
  },
  (t) => [
    primaryKey({ columns: [t.userId, t.attributeId] }),
    check('user_attributes_rating_check', sql`${t.rating} between 1 and 99`),
    check('user_attributes_xp_check', sql`${t.xp} >= 0`),
  ],
).enableRLS();

export const drillCompletions = pgTable(
  'drill_completions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    drillId: uuid('drill_id')
      .notNull()
      .references(() => drills.id, { onDelete: 'restrict' }),
    completedAt: timestamp('completed_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('drill_completions_user_completed_idx').on(t.userId, t.completedAt.desc())],
).enableRLS();

export const milestones = pgTable(
  'milestones',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    period: periodEnum('period').notNull(),
    periodStart: date('period_start').notNull(),
    completed: boolean('completed').notNull().default(false),
  },
  (t) => [
    index('milestones_user_period_idx').on(t.userId, t.period, t.periodStart),
    check('milestones_title_check', sql`char_length(${t.title}) between 1 and 100`),
  ],
).enableRLS();

export const matches = pgTable(
  'matches',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    playedOn: date('played_on').notNull(),
    minutesPlayed: smallint('minutes_played').notNull(),
    goals: smallint('goals').notNull(),
    assists: smallint('assists').notNull(),
    shotsOnTarget: smallint('shots_on_target').notNull(),
    dribblesCompleted: smallint('dribbles_completed').notNull(),
    passesCompleted: smallint('passes_completed').notNull(),
    tacklesWon: smallint('tackles_won').notNull(),
    saves: smallint('saves').notNull().default(0),
    cleanSheet: boolean('clean_sheet').notNull().default(false),
  },
  (t) => [
    index('matches_user_played_on_idx').on(t.userId, t.playedOn.desc()),
    check('matches_minutes_played_check', sql`${t.minutesPlayed} between 0 and 150`),
    check('matches_goals_check', sql`${t.goals} between 0 and 99`),
    check('matches_assists_check', sql`${t.assists} between 0 and 99`),
    check('matches_shots_on_target_check', sql`${t.shotsOnTarget} between 0 and 99`),
    check('matches_dribbles_completed_check', sql`${t.dribblesCompleted} between 0 and 99`),
    check('matches_passes_completed_check', sql`${t.passesCompleted} between 0 and 500`),
    check('matches_tackles_won_check', sql`${t.tacklesWon} between 0 and 99`),
    check('matches_saves_check', sql`${t.saves} between 0 and 99`),
  ],
).enableRLS();

export const userCosmetics = pgTable(
  'user_cosmetics',
  {
    userId: uuid('user_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    cosmeticId: uuid('cosmetic_id')
      .notNull()
      .references(() => cosmetics.id, { onDelete: 'restrict' }),
  },
  (t) => [primaryKey({ columns: [t.userId, t.cosmeticId] })],
).enableRLS();

// ---------- Inferred types ----------

export type StatCategory = typeof statCategories.$inferSelect;
export type NewStatCategory = typeof statCategories.$inferInsert;
export type Attribute = typeof attributes.$inferSelect;
export type NewAttribute = typeof attributes.$inferInsert;
export type Drill = typeof drills.$inferSelect;
export type NewDrill = typeof drills.$inferInsert;
export type Cosmetic = typeof cosmetics.$inferSelect;
export type NewCosmetic = typeof cosmetics.$inferInsert;
export type Profile = typeof profiles.$inferSelect;
export type NewProfile = typeof profiles.$inferInsert;
export type UserCategoryRating = typeof userCategoryRatings.$inferSelect;
export type NewUserCategoryRating = typeof userCategoryRatings.$inferInsert;
export type UserAttribute = typeof userAttributes.$inferSelect;
export type NewUserAttribute = typeof userAttributes.$inferInsert;
export type DrillCompletion = typeof drillCompletions.$inferSelect;
export type NewDrillCompletion = typeof drillCompletions.$inferInsert;
export type Milestone = typeof milestones.$inferSelect;
export type NewMilestone = typeof milestones.$inferInsert;
export type Match = typeof matches.$inferSelect;
export type NewMatch = typeof matches.$inferInsert;
export type UserCosmetic = typeof userCosmetics.$inferSelect;
export type NewUserCosmetic = typeof userCosmetics.$inferInsert;
