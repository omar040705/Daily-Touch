CREATE TYPE "public"."period_enum" AS ENUM('daily', 'weekly');--> statement-breakpoint
CREATE TYPE "public"."position_enum" AS ENUM('striker', 'winger', 'attacking_mid', 'central_mid', 'defensive_mid', 'fullback', 'center_back', 'goalkeeper');--> statement-breakpoint
CREATE TABLE "attributes" (
	"id" smallint PRIMARY KEY NOT NULL,
	"category_id" smallint NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	CONSTRAINT "attributes_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
ALTER TABLE "attributes" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "cosmetics" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"price_coins" integer NOT NULL,
	"asset_path" text NOT NULL,
	CONSTRAINT "cosmetics_name_unique" UNIQUE("name"),
	CONSTRAINT "cosmetics_price_coins_check" CHECK ("cosmetics"."price_coins" >= 0)
);
--> statement-breakpoint
ALTER TABLE "cosmetics" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "drill_completions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"drill_id" uuid NOT NULL,
	"completed_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "drill_completions" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "drills" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"attribute_id" smallint NOT NULL,
	"name" text NOT NULL,
	"description" text NOT NULL,
	"points" smallint NOT NULL,
	"coin_reward" integer NOT NULL,
	CONSTRAINT "drills_name_unique" UNIQUE("name"),
	CONSTRAINT "drills_points_check" CHECK ("drills"."points" > 0),
	CONSTRAINT "drills_coin_reward_check" CHECK ("drills"."coin_reward" >= 0)
);
--> statement-breakpoint
ALTER TABLE "drills" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "matches" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"played_on" date NOT NULL,
	"minutes_played" smallint NOT NULL,
	"goals" smallint NOT NULL,
	"assists" smallint NOT NULL,
	"shots_on_target" smallint NOT NULL,
	"dribbles_completed" smallint NOT NULL,
	"passes_completed" smallint NOT NULL,
	"tackles_won" smallint NOT NULL,
	"saves" smallint DEFAULT 0 NOT NULL,
	"clean_sheet" boolean DEFAULT false NOT NULL,
	CONSTRAINT "matches_minutes_played_check" CHECK ("matches"."minutes_played" between 0 and 150),
	CONSTRAINT "matches_goals_check" CHECK ("matches"."goals" between 0 and 99),
	CONSTRAINT "matches_assists_check" CHECK ("matches"."assists" between 0 and 99),
	CONSTRAINT "matches_shots_on_target_check" CHECK ("matches"."shots_on_target" between 0 and 99),
	CONSTRAINT "matches_dribbles_completed_check" CHECK ("matches"."dribbles_completed" between 0 and 99),
	CONSTRAINT "matches_passes_completed_check" CHECK ("matches"."passes_completed" between 0 and 500),
	CONSTRAINT "matches_tackles_won_check" CHECK ("matches"."tackles_won" between 0 and 99),
	CONSTRAINT "matches_saves_check" CHECK ("matches"."saves" between 0 and 99)
);
--> statement-breakpoint
ALTER TABLE "matches" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "milestones" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"title" text NOT NULL,
	"period" "period_enum" NOT NULL,
	"period_start" date NOT NULL,
	"completed" boolean DEFAULT false NOT NULL,
	CONSTRAINT "milestones_title_check" CHECK (char_length("milestones"."title") between 1 and 100)
);
--> statement-breakpoint
ALTER TABLE "milestones" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "profiles" (
	"id" uuid PRIMARY KEY NOT NULL,
	"username" text NOT NULL,
	"position" "position_enum" NOT NULL,
	"coins" integer DEFAULT 0 NOT NULL,
	"overall" smallint NOT NULL,
	"equipped_cosmetic_id" uuid,
	"photo_path" text,
	CONSTRAINT "profiles_username_unique" UNIQUE("username"),
	CONSTRAINT "profiles_username_check" CHECK ("profiles"."username" ~ '^[a-z0-9_]{3,20}$'),
	CONSTRAINT "profiles_coins_check" CHECK ("profiles"."coins" >= 0),
	CONSTRAINT "profiles_overall_check" CHECK ("profiles"."overall" between 1 and 99)
);
--> statement-breakpoint
ALTER TABLE "profiles" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "stat_categories" (
	"id" smallint PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	CONSTRAINT "stat_categories_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
ALTER TABLE "stat_categories" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "user_attributes" (
	"user_id" uuid NOT NULL,
	"attribute_id" smallint NOT NULL,
	"rating" smallint NOT NULL,
	"xp" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "user_attributes_user_id_attribute_id_pk" PRIMARY KEY("user_id","attribute_id"),
	CONSTRAINT "user_attributes_rating_check" CHECK ("user_attributes"."rating" between 1 and 99),
	CONSTRAINT "user_attributes_xp_check" CHECK ("user_attributes"."xp" >= 0)
);
--> statement-breakpoint
ALTER TABLE "user_attributes" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "user_category_ratings" (
	"user_id" uuid NOT NULL,
	"category_id" smallint NOT NULL,
	"rating" smallint NOT NULL,
	CONSTRAINT "user_category_ratings_user_id_category_id_pk" PRIMARY KEY("user_id","category_id"),
	CONSTRAINT "user_category_ratings_rating_check" CHECK ("user_category_ratings"."rating" between 1 and 99)
);
--> statement-breakpoint
ALTER TABLE "user_category_ratings" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "user_cosmetics" (
	"user_id" uuid NOT NULL,
	"cosmetic_id" uuid NOT NULL,
	CONSTRAINT "user_cosmetics_user_id_cosmetic_id_pk" PRIMARY KEY("user_id","cosmetic_id")
);
--> statement-breakpoint
ALTER TABLE "user_cosmetics" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "attributes" ADD CONSTRAINT "attributes_category_id_stat_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."stat_categories"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "drill_completions" ADD CONSTRAINT "drill_completions_user_id_profiles_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "drill_completions" ADD CONSTRAINT "drill_completions_drill_id_drills_id_fk" FOREIGN KEY ("drill_id") REFERENCES "public"."drills"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "drills" ADD CONSTRAINT "drills_attribute_id_attributes_id_fk" FOREIGN KEY ("attribute_id") REFERENCES "public"."attributes"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "matches" ADD CONSTRAINT "matches_user_id_profiles_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "milestones" ADD CONSTRAINT "milestones_user_id_profiles_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_id_users_id_fk" FOREIGN KEY ("id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_equipped_cosmetic_id_cosmetics_id_fk" FOREIGN KEY ("equipped_cosmetic_id") REFERENCES "public"."cosmetics"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_attributes" ADD CONSTRAINT "user_attributes_user_id_profiles_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_attributes" ADD CONSTRAINT "user_attributes_attribute_id_attributes_id_fk" FOREIGN KEY ("attribute_id") REFERENCES "public"."attributes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_category_ratings" ADD CONSTRAINT "user_category_ratings_user_id_profiles_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_category_ratings" ADD CONSTRAINT "user_category_ratings_category_id_stat_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."stat_categories"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_cosmetics" ADD CONSTRAINT "user_cosmetics_user_id_profiles_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_cosmetics" ADD CONSTRAINT "user_cosmetics_cosmetic_id_cosmetics_id_fk" FOREIGN KEY ("cosmetic_id") REFERENCES "public"."cosmetics"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "drill_completions_user_completed_idx" ON "drill_completions" USING btree ("user_id","completed_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "drills_attribute_id_idx" ON "drills" USING btree ("attribute_id");--> statement-breakpoint
CREATE INDEX "matches_user_played_on_idx" ON "matches" USING btree ("user_id","played_on" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "milestones_user_period_idx" ON "milestones" USING btree ("user_id","period","period_start");