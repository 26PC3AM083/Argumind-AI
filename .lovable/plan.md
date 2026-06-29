## ArguMind AI — Part 3 Build Plan

Extending the existing project. No redesign, no DB reset. All new tables additive, all new routes under `_authenticated/`. Same glass + gradient + framer-motion design system.

---

### 1. Database (additive migration)

New tables (with GRANTs + RLS scoped to `auth.uid()`):

- `achievements` — catalog (code, title, description, icon, xp_reward, criteria jsonb). Seeded.
- `user_achievements` — (user_id, achievement_code, unlocked_at).
- `xp_events` — (user_id, source, amount, meta, created_at) for XP graph.
- `streaks` — (user_id, current, longest, last_active_date, shields).
- `daily_challenges` — (date, topic, category, prompt, xp_bonus). One per day.
- `user_daily_challenges` — (user_id, challenge_id, completed_at, score).
- `arena_stats` — (user_id, rank_points, wins, losses, current_rank, tournament_progress jsonb).
- `interview_sessions` — (user_id, mode, transcript jsonb, scores jsonb, feedback jsonb, created_at).
- `speech_sessions` — (user_id, scenario, transcript text, scores jsonb, feedback jsonb, improved_speech text, created_at).
- `learning_paths` — (user_id, week_plan jsonb, current_week, generated_at).
- Extend `debates`: add `mode` text default `'practice'` (practice|ranked|tournament|survival|timed), `round` int, `won` bool.

DB function `award_xp(user_id, source, amount, meta)` — inserts xp_event, updates profile xp/level, recomputes streak.

### 2. Server functions (new `*.functions.ts` files)

- `src/lib/gamification.functions.ts` — `getGamificationSummary`, `getXpHistory`, `listAchievements`, `claimStreakShield`.
- `src/lib/arena.functions.ts` — `startArenaDebate({ mode, difficulty })`, `getArenaStats`, `getLeaderboardPosition` (self-only since no public profiles).
- `src/lib/interview.functions.ts` — `createInterview`, `getInterview`, `evaluateInterview` (structured AI judge).
- `src/lib/speech.functions.ts` — `createSpeech`, `evaluateSpeech` (generates score + rewritten speech).
- `src/lib/challenges.functions.ts` — `getTodayChallenge` (lazily generates via AI if missing for date), `completeChallenge`.
- `src/lib/learning-path.functions.ts` — `getOrGenerateLearningPath`, `advanceWeek`.
- Extend `debates.functions.ts` `evaluateDebate` to: award via `award_xp`, set `won` if overall ≥ 70, bump arena rank if mode=ranked, check & unlock achievements, update streak.

### 3. API routes (streaming)

- `src/routes/api/interview-chat.ts` — mirrors `debate-chat`, persists to `interview_sessions.transcript`.
- `src/routes/api/speech-feedback.ts` (optional — can reuse server fn).

### 4. New pages (all under `_authenticated/`)

- `arena.index.tsx` — mode picker (Ranked / Tournament / Survival / Timed) + current rank card + tournament bracket preview.
- `arena.$mode.tsx` — sets up the right debate config, redirects into `/debate/$id` with `mode` flag.
- `interview.index.tsx` — pick mode (HR / Tech / Behavioral / Pitch) → creates session → routes to chat.
- `interview.$id.tsx` — chat UI + "End Interview" → results panel.
- `speech.index.tsx` — pick scenario, paste/type speech, get evaluation + rewrite.
- `challenges.tsx` — today's challenge card + history.
- `achievements.tsx` — grid of badges (locked/unlocked) with progress bars.
- `progress.tsx` — XP growth chart (recharts), win rate, skill trend, DNA trend.
- `path.tsx` — 5-week roadmap with current-week highlight.

### 5. Existing pages updated

- `dashboard.tsx` — add: Daily Challenge card, Streak widget (with shield button), XP-to-next-level bar, Arena rank chip, Achievements teaser (3 latest), smart notification banner.
- `site-nav.tsx` — add links: Arena, Interview, Speech, Challenges, Progress.
- `debate.$debateId.tsx` — surface "timed" countdown when `mode=timed`; show "round X" badge in survival/tournament.
- `debate-results.tsx` — show XP gained, new achievements unlocked, rank change.

### 6. Smart difficulty + notifications (lightweight)

- After each debate evaluation, store rolling 5-debate avg; `recommendedDifficulty` helper used in setup defaults.
- Notifications: derived client-side from gamification summary (no separate table) — banner component on dashboard.

### 7. UI primitives reused

shadcn Card / Badge / Progress / Tabs / Dialog + existing glass utilities. Recharts for graphs (already installed via shadcn chart). Framer-motion for transitions matching existing pages.

---

### Out of scope (call out)

- No public leaderboard (no public profiles table, would require new RLS surface). "Leaderboard position" is self-only ("top X%") computed server-side.
- No voice input for speech simulator (text-only this pass; mic capture is a follow-up).
- Tournament is a simulated single-user bracket (not multiplayer).

Confirm and I'll ship it in one pass.
