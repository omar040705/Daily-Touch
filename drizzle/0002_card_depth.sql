-- Card depth: 12 positions, skill moves / weak foot stars, team crest (docs/schema.md).
-- Hand-edited: drizzle-kit wanted to drop and recreate position_enum, which fails for existing
-- 'winger' and 'fullback' rows. Renaming keeps those profiles valid (winger → LW, fullback → LB),
-- and the new values are added in the same order as POSITIONS in src/lib/constants.ts.
ALTER TYPE "public"."position_enum" RENAME VALUE 'winger' TO 'left_wing';--> statement-breakpoint
ALTER TYPE "public"."position_enum" RENAME VALUE 'fullback' TO 'left_back';--> statement-breakpoint
ALTER TYPE "public"."position_enum" ADD VALUE IF NOT EXISTS 'right_wing' AFTER 'left_wing';--> statement-breakpoint
ALTER TYPE "public"."position_enum" ADD VALUE IF NOT EXISTS 'left_wing_back' BEFORE 'left_back';--> statement-breakpoint
ALTER TYPE "public"."position_enum" ADD VALUE IF NOT EXISTS 'right_wing_back' AFTER 'left_back';--> statement-breakpoint
ALTER TYPE "public"."position_enum" ADD VALUE IF NOT EXISTS 'right_back' AFTER 'right_wing_back';--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN "crest_path" text;--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN "skill_moves" smallint DEFAULT 2 NOT NULL;--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN "weak_foot" smallint DEFAULT 2 NOT NULL;--> statement-breakpoint
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_skill_moves_check" CHECK ("profiles"."skill_moves" between 1 and 5);--> statement-breakpoint
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_weak_foot_check" CHECK ("profiles"."weak_foot" between 1 and 5);
