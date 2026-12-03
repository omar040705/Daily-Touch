// Drill catalog. Owned by T4: fill this array (at least 2 drills per attribute, see
// docs/decisions.md#drills). The seed upserts by name, so renaming a drill adds a new row:
// keep names stable once they're live (completions reference the old row).
import type { AttributeSlug } from '@/lib/constants';
import { DRILL_DIFFICULTIES, type Difficulty } from '@/lib/drills/rules';

export const DRILLS: {
  name: string;
  attributeSlug: AttributeSlug;
  description: string;
  points: number;
  coinReward: number;
}[] = [];

function drill(
  attributeSlug: AttributeSlug,
  difficulty: Difficulty,
  name: string,
  description: string,
) {
  DRILLS.push({ name, attributeSlug, description, ...DRILL_DIFFICULTIES[difficulty] });
}

// ---------- Physical ----------

drill(
  'sprint_speed',
  'medium',
  'Flying 30s',
  'Mark a 10 m run-in zone followed by a 30 m sprint zone with cones. Jog through the run-in, hit full speed by the second cone and sprint flat out to the last one. Walk back slowly to recover (about 90 seconds). Complete when you have done 6 full-effort sprints.',
);
drill(
  'sprint_speed',
  'hard',
  'Ball Carry Sprints',
  'Set two cones 40 m apart. Push the ball well ahead with your laces and sprint after it, using no more than 4 touches to reach the far cone. Walk back as your recovery. Complete after 8 runs in which you kept the ball under control all the way to the far cone.',
);

drill(
  'acceleration',
  'medium',
  'Get-Up Starts',
  'Lie face down behind a cone. On your own count (or a partner’s clap) jump up and sprint 10 m to a second cone, then walk back. Complete after 8 starts, each one from flat on the ground.',
);
drill(
  'acceleration',
  'easy',
  'Five-Metre Bursts',
  'Set two cones 5 m apart. From a staggered standing start, explode to the far cone in as few steps as possible, stop, turn and burst back. Complete after 3 sets of 6 bursts with 1 minute of rest between sets.',
);

drill(
  'strength',
  'medium',
  'Bodyweight Strength Circuit',
  'Do 3 rounds of: 12 squats, 10 push-ups, 10 reverse lunges on each leg and a 40-second plank. Rest 90 seconds between rounds. Complete when you have finished all 3 rounds with good form (chest up on squats, straight body on push-ups and the plank).',
);
drill(
  'strength',
  'hard',
  'Shielding Battles',
  'Needs a partner. In a 5 m square, keep the ball away from your partner for 30 seconds by getting your body between them and the ball: low centre of gravity, arm out, ball on your far foot. Swap roles after each round. Complete after 6 rounds as the shielder in which you kept the ball inside the square for the full 30 seconds at least 4 times.',
);

drill(
  'stamina',
  'hard',
  'Box-to-Box Runs',
  'Set two cones 60 m apart (about box to box). Run from one to the other in under 15 seconds, then rest for 30 seconds. Repeat from the cone you finished at. Complete after 12 runs, all inside 15 seconds.',
);
drill(
  'stamina',
  'medium',
  'Twenty-Minute Ball Run',
  'Jog with a ball at your feet for 20 minutes without stopping, changing direction every 20 m or so and using both feet. Complete when you have kept moving for the full 20 minutes without stopping to walk.',
);

drill(
  'jumping',
  'medium',
  'Box Jump Sets',
  'Use a sturdy box, bench or step about knee height. Jump up with both feet, land softly with bent knees, then step down. Do 4 sets of 8 with 90 seconds of rest. Complete when all 32 jumps landed under control.',
);
drill(
  'jumping',
  'easy',
  'Tuck Jump Sets',
  'Do 3 sets of 10 tuck jumps: jump straight up, pull your knees towards your chest and land softly on the balls of your feet. Rest 1 minute between sets. Complete when all 30 jumps are done with soft, balanced landings.',
);

drill(
  'agility',
  'easy',
  'Cone Slalom',
  'Put 6 cones in a line, 1.5 m apart. Weave through them on foot as fast as you can while facing forward, then weave back. Complete after 8 runs without knocking a cone over.',
);
drill(
  'agility',
  'medium',
  'T-Drill',
  'Set out a T: a start cone, a middle cone 10 m ahead, and cones 5 m to the left and right of the middle one. Sprint to the middle, shuffle left, shuffle 10 m right, shuffle back to the middle, then backpedal to the start. Complete after 6 reps with 60 seconds of rest, never crossing your feet on the shuffles.',
);

drill(
  'balance',
  'medium',
  'Single-Leg Wall Passing',
  'Stand on one leg 5 m from a wall and pass with your other foot, then control the return without putting the raised foot down. Do 20 passes on each leg. Complete when both legs are done with no more than 3 touch-downs per leg.',
);
drill(
  'balance',
  'easy',
  'Single-Leg Holds',
  'On each leg, do 3 rounds of a 30-second hold with eyes open followed by a 20-second hold with eyes closed. Complete when all rounds are done with the raised foot touching down no more than twice in total.',
);

drill(
  'work_rate',
  'hard',
  'Press and Recover',
  'Set cones 20 m apart. Sprint 20 m (the press), backpedal 5 m, then jog back to the start (the recovery). That is one rep; take 10 seconds of rest. Do 2 sets of 10 reps with 2 minutes between sets. Complete when all 20 reps are done without cutting the recovery jog short.',
);
drill(
  'work_rate',
  'medium',
  'Shuttle Ladder',
  'Put cones at 5, 10, 15 and 20 m from a start line. Sprint to 5 m and back, then 10 m and back, then 15 m and back, then 20 m and back: that is one rep (100 m). Complete after 5 reps with 60 seconds of rest between them.',
);

// ---------- Mental ----------

drill(
  'composure',
  'medium',
  'Fatigue Finishing',
  'Mark a target zone in each bottom corner of a goal or wall (about 1 m wide). Sprint 20 seconds flat out, then immediately take one placed shot at a corner zone from 12 m. Complete after 10 rounds with at least 5 shots in a target zone.',
);
drill(
  'composure',
  'hard',
  'Pressure Rondo',
  'Needs at least 3 others. In a 6 m square, play 3 (or 4) v 1 keep-ball with yourself on the outside. Each time the ball comes to you, take a controlled touch and pass while the defender closes you down; no panicked first-time clearances. Play 5 minutes. Complete when you lost the ball 3 times or fewer.',
);

drill(
  'concentration',
  'easy',
  'Counted Juggling',
  'Juggle for 5 minutes in total, counting every touch out loud and restarting the count whenever the ball drops. Complete when the 5 minutes are up and you have hit a streak of at least 20 touches, or beaten your previous best.',
);
drill(
  'concentration',
  'medium',
  'Alternate-Foot Wall Marathon',
  'Stand 5 m from a wall and pass against it, alternating feet on every pass (left, right, left …). A wrong foot or a miscontrol resets your count to zero. Play 3 rounds of 2 minutes. Complete when you have reached a streak of 40 passes in any round.',
);

drill(
  'decision_making',
  'medium',
  'Colour Call Passing',
  'Place 3 different-coloured cones (or numbered targets) 8–10 m away in different directions. As the ball reaches you, a partner calls a colour and you pass to that target within 2 touches. Solo option: use a random-colour app on a timer and a wall to play the ball off. Complete after 30 calls with at least 24 correct passes.',
);
drill(
  'decision_making',
  'hard',
  '2v1 Attack Choices',
  'Needs 2 others: one teammate and one defender. Attack a small goal from 20 m in a 2v1. Commit the defender, then pass if they block your path or dribble if they cover the pass. Complete after 15 attacks with at least 9 goals.',
);

drill(
  'positioning',
  'medium',
  'Support Angles',
  'Needs 2 others. The two of them pass and move inside a 15 m square; a cone in the middle is a defender. Keep moving so you form a triangle with them and the cone is never between you and the ball. Play 3 rounds of 3 minutes. Complete when the passers agree you were available at least 8 times out of 10 in each round.',
);
drill(
  'positioning',
  'easy',
  'Freeze-Frame Clip Study',
  'Watch 20 minutes of a full-pitch match video (any level) and follow a player in your position. Pause each time the ball switches sides and say or write where that player should stand and why, then play on to check. Complete after 10 paused moments.',
);

drill(
  'tenacity',
  'hard',
  'Win It Back',
  'Needs a partner. Play 1v1 in a 10 m box. Each time you lose the ball, you have 5 seconds to win it back (your partner counts out loud). Play 10 rounds. Complete when you won the ball back within 5 seconds in at least 5 rounds.',
);
drill(
  'tenacity',
  'medium',
  'Recovery Run Repeats',
  'Set two cones 30 m apart. Sprint 30 m, then turn straight away and sprint back, as if chasing back after losing the ball. Start a new rep every 45 seconds for 10 reps. Complete when every rep started on time, including the last ones when you are tired.',
);

drill(
  'vision',
  'medium',
  'Shoulder Check Calls',
  'Needs 2 others. One passes to you from 10 m; the other stands behind you and holds up 0–5 fingers just before each pass. Check over your shoulder and shout the number before your first touch. Complete after 30 receptions with at least 24 correct calls.',
);
drill(
  'vision',
  'medium',
  'Gate Finder',
  'Set up 5 cone gates (1 m wide) 10–20 m away at different angles around a 5 m centre square. Dribble in the square; every 10 seconds (a partner’s clap or a phone interval timer) lift your head, pick the gate furthest from the way you are facing and pass through it within 3 touches. Complete after 20 passes with at least 14 through a gate.',
);

drill(
  'reactions',
  'easy',
  'Drop Catch',
  'Needs a partner. They hold a tennis ball in each hand at shoulder height and drop one at random. Catch it before it bounces twice. Complete after 30 drops with at least 22 catches.',
);
drill(
  'reactions',
  'medium',
  'Colour Cone Reactions',
  'Place 4 different-coloured cones 5 m around you. A partner (or a random-colour app) calls a colour; sprint and touch that cone, then get back to the middle before the next call. Do 3 sets of 10 calls. Complete when you moved to the correct cone at least 27 times out of 30.',
);

drill(
  'offensive_awareness',
  'medium',
  'Follow Every Shot',
  'Shoot at a goal or a rebound wall from 14 m. After every shot, immediately follow it in and finish any rebound or loose ball within 2 touches. Take 15 shots. Complete when you followed in after every shot and scored at least 6 rebounds or follow-ups.',
);
drill(
  'offensive_awareness',
  'hard',
  'Timed Runs in Behind',
  'Needs a partner and a cone line as the offside line. Start level with the line, curve your run to stay onside, and time it so your partner’s pass from 25 m meets you in stride behind the line. Complete after 15 runs with at least 10 received onside and in stride.',
);

// ---------- Shooting ----------

drill(
  'finishing',
  'medium',
  'One-Touch Finishing',
  'Have a partner roll balls across from the side, or play the ball off a wall at an angle, and finish first time into a goal from 10–12 m. Complete after 20 attempts with at least 12 on target.',
);
drill(
  'finishing',
  'easy',
  'Corner Picker',
  'Mark a zone in each bottom corner of a goal or wall. From 12 m, call a corner before each shot and side-foot it there. Complete after 20 shots with at least 10 in the corner you called.',
);
drill(
  'finishing',
  'hard',
  'Turn and Finish',
  'Stand with your back to goal at the penalty spot. Have a partner pass into your feet (or play it off a wall), turn in one or two touches and shoot. Complete after 20 attempts with at least 10 goals, using both feet to turn.',
);

drill(
  'long_shots',
  'medium',
  'Edge of the Box',
  'Set the ball 20–25 m out, take one touch out of your feet and strike at goal. Complete after 20 shots with at least 8 on target.',
);
drill(
  'long_shots',
  'hard',
  'Long-Range Corners',
  'Place two cones on the goal line, 1.5 m inside each post. From 25–30 m, dribble a few metres and strike the moving ball. Complete after 15 shots with at least 6 on target, of which at least 3 go outside the cones (into the corners).',
);

drill(
  'volleys',
  'medium',
  'Self-Toss Volleys',
  'Toss the ball up, let it drop and volley it at a goal or wall target from 10 m, keeping it below the crossbar (or a marked line on the wall). Complete after 20 volleys with at least 10 on target and under the bar.',
);
drill(
  'volleys',
  'hard',
  'Crossed Volleys',
  'Needs a partner. They throw or cross from 10 m wide of the goal; meet the ball with a full or side volley before it bounces. Complete after 20 attempts with at least 8 on target.',
);

drill(
  'penalties',
  'medium',
  'Pressure Penalties',
  'Take 10 penalties against a keeper or into a marked corner zone, picking your spot before each run-up. Complete when you have taken all 10 and scored 7 or more.',
);
drill(
  'penalties',
  'easy',
  'Penalty Routine Builder',
  'Choose one routine: the same number of steps back, one breath, eyes on your spot. Use it for 10 penalties into a marked corner zone. Complete when you have used the routine for all 10 and scored at least 6 in the zone.',
);

drill(
  'shot_power',
  'medium',
  'Laces Drives',
  'From 16–18 m, strike a stationary ball with your laces at a goal or wall, aiming low and hard. Complete after 20 strikes with at least 12 on target that reach the goal or wall without bouncing.',
);
drill(
  'shot_power',
  'hard',
  'Rebound Power',
  'Stand 18 m from a solid wall and put a cone 10 m from the wall. Strike with your laces; the rebound must roll back past the cone. Complete after 20 strikes with at least 10 rebounds past the cone.',
);

// ---------- Defending ----------

drill(
  'slide_tackling',
  'easy',
  'Slide Technique',
  'Soft grass only, shin pads on. Place a ball 3 m ahead, jog in and slide with the leg nearest the ball, hooking it away while the other leg bends underneath you. Do 10 slides on each side. Complete when all 20 slides were low, ball-first and with no studs showing.',
);
drill(
  'slide_tackling',
  'medium',
  'Chase-Down Slides',
  'Soft grass only, shin pads on, needs a partner. Your partner dribbles toward a line 15 m away with a 2 m head start; chase and slide to knock the ball out before the line. Complete after 12 attempts with at least 6 clean wins (ball first, no contact with your partner).',
);

drill(
  'stand_tackling',
  'medium',
  '1v1 Jockey and Tackle',
  'Needs a partner. They dribble at you in a 10 m wide channel. Stay side-on and jockey, wait for a heavy touch, then make a firm block tackle. Complete after 15 reps with at least 8 tackles won without diving in.',
);
drill(
  'stand_tackling',
  'easy',
  'Block Tackle Reps',
  'Pass the ball firmly against a wall from 6 m. As it comes back, step across, plant your standing foot and block it dead with the inside of your foot, body over the ball. Complete after 30 reps with at least 24 balls stopped dead within 1 m.',
);

drill(
  'interceptions',
  'medium',
  'Passing Lane Reads',
  'Needs 2 others passing to each other 10–12 m apart. Start 3 m off the passing line; you may only move once the passer looks down at the ball. Complete after 20 passes with at least 6 interceptions or clean touches.',
);
drill(
  'interceptions',
  'easy',
  'Two-Gate Intercept',
  'Needs a partner. Set two 1 m cone gates 5 m apart, 10 m from your partner, and stand between them. They pass through either gate; read their hips and step in to intercept. Complete after 20 passes with at least 10 stopped.',
);

drill(
  'marking',
  'medium',
  'Mirror Marking',
  'Needs a partner. In a 10 m square, your partner moves freely for 20 seconds trying to get 2 m away from you; stay within arm’s length and on the goal side (pick one edge as your goal). Complete after 8 rounds with at least 6 in which they never got clear.',
);
drill(
  'marking',
  'hard',
  'Goal-Side Denial',
  'Needs 2 others: an attacker and a passer 20 m away. The attacker makes runs to receive; stay goal-side and deny or win the ball. Complete after 10 attempts with at least 6 in which the attacker could not turn with the ball.',
);

drill(
  'defensive_awareness',
  'medium',
  'Cover Shadow Calls',
  'Set two cones as a goal and 4 numbered cones 20 m out. A partner calls a number (solo: roll a die and re-roll 5s and 6s); sprint to the spot between that cone and the middle of the goal, 5–8 m off it, and finish side-on. Complete after 20 calls with at least 16 correct positions.',
);
drill(
  'defensive_awareness',
  'easy',
  'Back-Line Clip Study',
  'Watch 15 minutes of a match video, pausing each time the ball is played toward the back line. Say whether the defender should step up, hold or drop, and why, then play on to check. Complete after 10 paused moments.',
);

// ---------- Technical ----------

drill(
  'ball_control',
  'easy',
  'Wall Receive and Set',
  'Stand 5 m from a wall. Pass, then receive across your body with your back foot so the ball is set for the next pass, alternating feet. Do 3 sets of 2 minutes. Complete when you had to chase the ball fewer than 3 times in each set.',
);
drill(
  'ball_control',
  'medium',
  'High Ball Cushion',
  'Throw the ball at least 5 m up and kill it dead as it lands: 10 with your foot, 10 with your thigh and 10 with your chest. Complete after 30 attempts with at least 20 settled within one step.',
);

drill(
  'dribbling',
  'medium',
  'Cone Gate Dribble',
  'Scatter 10 cone gates (1 m wide) in a 15 m square. Dribble through as many different gates as you can in 60 seconds, using both feet. Complete after 4 rounds with at least 12 gates in each.',
);
drill(
  'dribbling',
  'easy',
  'Move Mastery',
  'Pick one skill move (stepover, drag-back, Cruyff turn or croqueta). At a cone, do it 10 times with each foot at walking pace, then 10 times with each foot at speed. Complete when all 40 reps are done.',
);
drill(
  'dribbling',
  'hard',
  '1v1 to the End Line',
  'Needs a partner. In a 10 m wide, 20 m long channel, try to dribble past them and stop the ball on the end line. Complete after 15 attempts with at least 7 successful.',
);

drill(
  'short_passing',
  'easy',
  'Two-Touch Wall Passing',
  'Stand 5 m from a wall. Control and pass with two touches, alternating feet. Complete after 100 passes with no more than 5 that missed the wall or needed chasing.',
);
drill(
  'short_passing',
  'medium',
  'Gate Passing',
  'Set a 1 m cone gate 10 m away with a wall or partner behind it. Pass through the gate with the inside of your foot: 25 with your left, 25 with your right. Complete after 50 passes with at least 40 through the gate.',
);

drill(
  'long_passing',
  'medium',
  'Long Switch',
  'Mark a 10 m square 30–40 m away (or have a partner stand in it). Hit lofted passes into it. Complete after 20 passes with at least 10 landing in the square on the full.',
);
drill(
  'long_passing',
  'hard',
  'Driven Long Balls',
  'Needs a partner 40 m away. Hit low, driven passes they can control without moving more than 2 steps. Complete after 20 passes with at least 10 that reached them that way.',
);

drill(
  'crossing',
  'medium',
  'Byline Crosses',
  'Mark near-post, penalty-spot and far-post zones with cones. Dribble down the wing to near the byline and cross into a zone you call before each cross. Complete after 20 crosses with at least 10 into the called zone.',
);
drill(
  'crossing',
  'easy',
  'Early Whipped Crosses',
  'From 30 m out on the wing, whip an early cross into the zone between the 6-yard box and the penalty spot (mark it with cones). Complete after 15 crosses with at least 8 landing in the zone.',
);

drill(
  'free_kick_accuracy',
  'hard',
  'Over the Wall',
  'Set a ball 20–22 m from goal and a "wall" 9 m from the ball (stacked chairs, bins or mannequins about 1.8 m tall). Take 15 free kicks. Complete when at least 5 go over or around the wall and on target.',
);
drill(
  'free_kick_accuracy',
  'medium',
  'Target Free Kicks',
  'From 18 m, aim at a top-corner target (hang a shirt or mark a 1 m zone). Take 20 free kicks. Complete when at least 10 are on target and at least 4 hit the target zone.',
);

drill(
  'heading_accuracy',
  'easy',
  'Header Returns',
  'A partner throws the ball from 5 m and you head it back into their hands. Solo option: toss it up yourself and head it at a 1 m target on a wall. Complete after 30 headers with at least 22 that reached the hands or target.',
);
drill(
  'heading_accuracy',
  'hard',
  'Attacking Headers',
  'Needs a partner crossing or throwing from wide. Make a run, attack the ball and head it down toward either corner of the goal. Complete after 20 attempts with at least 8 on target.',
);

drill(
  'curve',
  'medium',
  'Bend Around the Pole',
  'Put a pole, a stack of cones or a bag 8 m away, directly in line with a target 20 m away. Bend the ball around it: 10 with the inside of each foot and 5 with the outside of each foot. Complete after 30 passes with at least 15 that curled around and reached the target.',
);
drill(
  'curve',
  'hard',
  'Far-Post Curlers',
  'From the corner of the penalty area, curl shots into the far side of the goal, beyond a cone placed in the middle of the goal line. Complete after 20 attempts with at least 8 into the far side.',
);

// ---------- Goalkeeping ----------

drill(
  'diving',
  'easy',
  'Kneeling Side Dives',
  'Soft ground. Kneel; a partner rolls or throws the ball 1 m to either side. Fall sideways, catch it and land on your side, not your elbow. Solo option: place the ball 1 m to the side and fall onto it, collecting it cleanly. Complete after 20 dives (10 each side) with at least 16 clean.',
);
drill(
  'diving',
  'hard',
  'Full-Stretch Saves',
  'Needs a partner shooting or throwing toward the corners from 10 m. Dive to catch or parry the ball wide of the goal. Solo option: kick the ball hard at a rebound wall from 8 m at an angle and dive for the return. Complete after 20 attempts with at least 12 saved.',
);

drill(
  'handling',
  'easy',
  'Wall Catching',
  'Throw the ball hard at a wall from 3–4 m and catch the rebound: high balls with a W-shaped hand position, low balls scooped into your chest. Complete after 50 catches with no more than 3 dropped.',
);
drill(
  'handling',
  'medium',
  'Hold the Shot',
  'Needs a partner. They hit 20 shots at you from 12 m at body height. Catch and hold every one; no spills. Complete when at least 15 are held cleanly.',
);

drill(
  'reflexes',
  'medium',
  'Close-Range Reflexes',
  'Needs a partner. From 6 m, they volley or throw the ball quickly at random heights. Do 3 sets of 10. Complete after 30 attempts with at least 18 stopped.',
);
drill(
  'reflexes',
  'easy',
  'Tennis Ball Wall Reflexes',
  'Stand 2 m from a wall. Throw a tennis ball at it with one hand and catch it with the other, alternating hands, for 3 rounds of 60 seconds. Complete when you dropped no more than 5 in each round.',
);

drill(
  'rush_out',
  'medium',
  'Through-Ball Sweeper',
  'Start on your goal line. A partner plays through balls from 30 m toward your penalty area; judge each one and come out to collect it or clear it before a cone on the edge of the box. Solo option: kick the ball out from the penalty spot toward the box edge, sprint after it and collect before it crosses the line. Complete after 15 balls with at least 10 won.',
);
drill(
  'rush_out',
  'hard',
  '1v1 Smother',
  'Needs a partner. They dribble at you from 18 m. Close them down fast, make yourself big and spread or smother at the right moment. Complete after 12 attempts with at least 5 saves or forced misses.',
);

drill(
  'aerial_reach',
  'medium',
  'High Ball Catches',
  'A partner throws or crosses high balls into the 6-yard box. Call "keeper!", take off from one leg with the other knee up and catch at the highest point. Solo option: throw the ball high above you and do the same. Complete after 20 balls with at least 15 caught.',
);
drill(
  'aerial_reach',
  'easy',
  'Tip-Over Practice',
  'Stand on your line; a partner lobs balls toward the crossbar from 10 m. Backpedal with crossover steps and tip each one over with your fingers. Complete after 15 lobs with at least 10 clean tips.',
);

drill(
  'distribution',
  'easy',
  'Throw to Targets',
  'Set cones or a partner 15–30 m away. Throw 10 overarm and roll 10 underarm to them. Complete after 20 throws with at least 12 arriving within 3 m of the target.',
);
drill(
  'distribution',
  'medium',
  'Kicking Zones',
  'Mark a 15 m square 40 m away. Kick from your hands or the ground into it. Complete after 20 kicks with at least 10 landing in the square.',
);
