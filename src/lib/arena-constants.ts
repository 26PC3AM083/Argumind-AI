export const ARENA_RANKS = [
  { id: "bronze", label: "Bronze Speaker", min: 0, color: "from-amber-700 to-amber-500" },
  { id: "silver", label: "Silver Orator", min: 500, color: "from-slate-400 to-slate-300" },
  { id: "gold", label: "Gold Debater", min: 1200, color: "from-yellow-500 to-amber-400" },
  { id: "platinum", label: "Platinum Thinker", min: 2200, color: "from-cyan-400 to-sky-300" },
  { id: "diamond", label: "Diamond Strategist", min: 3500, color: "from-indigo-400 to-violet-400" },
] as const;
export type ArenaRankId = (typeof ARENA_RANKS)[number]["id"];

export function rankFromPoints(points: number): (typeof ARENA_RANKS)[number] {
  let current: (typeof ARENA_RANKS)[number] = ARENA_RANKS[0];
  for (const r of ARENA_RANKS) if (points >= r.min) current = r;
  return current;
}

export function nextRank(points: number) {
  return ARENA_RANKS.find((r) => points < r.min) ?? null;
}

export const ARENA_MODES = [
  { id: "ranked", label: "Ranked Debate", desc: "Single match. Win and climb the ranks.", icon: "Swords" },
  { id: "tournament", label: "AI Tournament", desc: "8-round knockout bracket against AI archetypes.", icon: "Trophy" },
  { id: "survival", label: "Survival Mode", desc: "Continuous rounds. Difficulty rises until you fall.", icon: "Shield" },
  { id: "timed", label: "Timed Battle", desc: "60-second answer windows. Speed earns bonus XP.", icon: "Timer" },
] as const;
export type ArenaModeId = (typeof ARENA_MODES)[number]["id"];

export function levelTitle(level: number) {
  if (level >= 100) return "Elite Communication Strategist";
  if (level >= 50) return "Master Orator";
  if (level >= 20) return "Advanced Debater";
  if (level >= 10) return "Confident Communicator";
  if (level >= 5) return "Developing Thinker";
  return "Beginner Speaker";
}
