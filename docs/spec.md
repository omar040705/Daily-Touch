# Daily Touch: Football Improvement Tracker

## Summary
Daily Touch is a football development tracker for amateur players who want to improve specific parts of their game and see their progress over time.

**The problem:** players who want to improve have nowhere to track daily progress that keeps them training consistently. Drills make them a little better each day, but that improvement can't be measured or seen right away.

**The solution:** turn improvement into a game.
1. At onboarding, a user enters their position, experience, training frequency and level of play, and gets a starting **player card** (FIFA-style) with six category ratings: Physical, Mental, Shooting, Defending, Technical, Goalkeeping. Each category is made up of attributes (40 in total; see [decisions.md](decisions.md#categories-and-attributes)).
2. They browse recommended **drills**. Completing one gives XP to a specific attribute (e.g. a penalty-taking drill raises *Penalties* under *Shooting*).
3. Higher attribute ratings raise the category ratings and the **overall** rating on the card, so growth is visible and measurable.
4. Each completion also earns **coins**, which buy card **cosmetics**.
5. **Milestones** (daily and weekly goals) and **match boosts** (good game → bonus XP for a week) give extra motivation.

The app is also a source of drill and training ideas.

## User persona
**Pele Player:** an amateur footballer who wants to improve his overall game consistently and track his progress.

## Features

### 1. Player Evolution (stats tracker)
A full list of player attributes, starting from the onboarding answers. Players raise their stats by completing drills, and see their card's overall, category and attribute ratings plus XP progress.
*Purpose:* track growth in numbers.
*Tickets:* T2 (onboarding and rating engine), T3 (profile and card)

### 2. Training Ground (drills)
Browse drills by category or attribute and complete them. Each completion gives XP to the drill's attribute and coins to the player.
*Purpose:* targeted drills for specific parts of the game.
*Ticket:* T4

### 3. Milestones (goals)
Users set their own daily and weekly targets (e.g. "complete 5 drills today") and claim coins when they finish them.
*Purpose:* short-term goals and the satisfaction of meeting them, on top of stat increases.
*Ticket:* T5

### 4. Matchday (match stats)
Users log matches (date, minutes, goals, assists, shots on target, dribbles, passes, tackles). Good performances give a **training boost** for the next 7 days. For example, scoring 1+ goals means Shooting drills give 1.5× XP.
*Purpose:* track game stats and push players to train after good games.
*Ticket:* T6

### 5. The Locker Room (cosmetics)
A store where coins buy card designs, which the player can equip on their card.
*Purpose:* FIFA-like visual rewards that make training feel like a game.
*Ticket:* T7

## Backend technology mapping
- **Database (Supabase Postgres via Drizzle):** per-user stats, completed drills, goals, match stats, coins, owned cosmetics.
- **Authentication (Supabase Auth, email and password):** required, because all progress belongs to a user.
- **Storage (Supabase Storage):** user card photos (private `avatars` bucket) and cosmetic assets (public `cosmetics` bucket).
- **Hosting:** Vercel.

## Out of scope (for now)
- Social features, leaderboards, friends
- Coaches or teams
- Auto-tracking milestones (milestones are self-reported; see [decisions.md](decisions.md#milestones))
- Per-user time zones (every day and week is counted in America/New_York; see [decisions.md](decisions.md#time))
