export const SLOTS = [["background","Backgrounds"],["outfit","Outfits"],["hat","Hats"],["accessory","Accessories"],["style","Styles"]];
export const ITEMS = [
  { id: "bg-ivory", slot: "background", name: "Ivory", price: 0, color: "#f1ead8" },
  { id: "bg-sky", slot: "background", name: "Sky", price: 20, color: "#cfe0f5" },
  { id: "bg-dusk", slot: "background", name: "Dusk", price: 40, minLevel: 3, color: "#2b3a55" },
  { id: "bg-gold", slot: "background", name: "Gilded", price: 80, minLevel: 5, color: "#e9d9a6" },
  { id: "outfit-navy", slot: "outfit", name: "Navy suit", price: 0, color: "#0b1f3a" },
  { id: "outfit-royal", slot: "outfit", name: "Royal blazer", price: 30, color: "#1f4fa3" },
  { id: "outfit-char", slot: "outfit", name: "Charcoal coat", price: 30, color: "#3a3f4b" },
  { id: "outfit-gold", slot: "outfit", name: "Gold jacket", price: 90, minLevel: 4, color: "#b8903a" },
  { id: "hat-cap", slot: "hat", name: "Classic cap", price: 25, kind: "cap", color: "#1f4fa3" },
  { id: "hat-crown", slot: "hat", name: "Crown", price: 150, minLevel: 8, kind: "crown", color: "#d9b24c" },
  { id: "acc-glasses", slot: "accessory", name: "Glasses", price: 30, kind: "glasses", color: "#222" },
  { id: "acc-medal", slot: "accessory", name: "Streak medal", price: 60, ach: "seven-day", kind: "medal", color: "#d9b24c" },
  { id: "style-classic", slot: "style", name: "Light-medium", price: 0, color: "#e8bf9a" },
  { id: "style-light", slot: "style", name: "Light", price: 0, color: "#f3d2b8" },
  { id: "style-tan", slot: "style", name: "Tan", price: 0, color: "#c68e63" },
  { id: "style-deep", slot: "style", name: "Deep", price: 0, color: "#8d5a3b" },
];
export const DEFAULT_INV = { owned: ["bg-ivory", "outfit-navy", "style-classic"],
  equipped: { background: "bg-ivory", outfit: "outfit-navy", style: "style-classic" } };
export const ACHIEVEMENTS = [
  { id: "first-task", name: "First Step", icon: "🌱", desc: "Complete your first task.", coins: 10, ok: (s) => s.tasksCompleted >= 1 },
  { id: "task-veteran", name: "Task Veteran", icon: "✅", desc: "Complete 100 tasks.", coins: 80, ok: (s) => s.tasksCompleted >= 100 },
  { id: "seven-day", name: "Seven Day Streak", icon: "🔥", desc: "Reach a 7-day streak.", coins: 30, ok: (s) => s.longestStreak >= 7 },
  { id: "consistency-king", name: "Consistency King", icon: "👑", desc: "Reach a 14-day streak.", coins: 50, ok: (s) => s.longestStreak >= 14 },
  { id: "thirty-day", name: "Thirty Day Streak", icon: "🏅", desc: "Reach a 30-day streak.", coins: 100, ok: (s) => s.longestStreak >= 30 },
  { id: "routine-legend", name: "Routine Legend", icon: "🏛️", desc: "Reach a 100-day streak.", coins: 200, ok: (s) => s.longestStreak >= 100 },
  { id: "rising-expert", name: "Rising Expert", icon: "📈", desc: "Reach level 5.", coins: 40, ok: (s) => s.level >= 5 },
  { id: "productivity-master", name: "Productivity Master", icon: "🎯", desc: "Reach level 10.", coins: 100, ok: (s) => s.level >= 10 },
];
export const QUESTS = [
  { id: "read", title: "Read for 20 minutes", exp: 8, coins: 3 },
  { id: "study", title: "Complete a study session", exp: 10, coins: 3 },
  { id: "walk", title: "Take a short walk", exp: 6, coins: 2 },
  { id: "tidy", title: "Organize your workspace", exp: 6, coins: 2 },
  { id: "water", title: "Drink water regularly", exp: 5, coins: 2 },
  { id: "extra", title: "Do one extra productive activity", exp: 8, coins: 3 },
];
