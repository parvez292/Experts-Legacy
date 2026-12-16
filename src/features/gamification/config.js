// All reward values are configurable here.
export const CONFIG = {
  exp: { High: 15, Medium: 10, Low: 5 },
  coins: { High: 5, Medium: 3, Low: 2 },
  restDaysPerWeek: 1, // rest days allowed per week
  penaltyRatio: 0.5, // missed task costs this share of its EXP reward
  streakMilestones: { 7: 50, 14: 100, 30: 200, 60: 400, 100: 800 }, // bonus EXP
};
// EXP needed to reach level n: 50*n*(n-1) -> L2=100, L3=300, L4=600
export const expForLevel = (n) => 50 * n * (n - 1);
export const levelFromExp = (e) => Math.floor((1 + Math.sqrt(1 + e / 12.5)) / 2);
export const DEFAULT_STATS = { tasksCompleted: 0, exp: 0, level: 1, coins: 0, streak: 0, longestStreak: 0, lastEvaluated: "" };
