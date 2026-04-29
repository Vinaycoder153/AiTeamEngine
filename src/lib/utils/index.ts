// ─── XP & Levels ─────────────────────────────────────────────────────────────

const LEVEL_THRESHOLDS = [
  0, 100, 250, 500, 850, 1300, 1900, 2650, 3600, 4800, 6300,
];

export function getLevel(xp: number): number {
  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    if (xp >= LEVEL_THRESHOLDS[i]) return i + 1;
  }
  return 1;
}

export function getXpForNextLevel(level: number): number {
  return LEVEL_THRESHOLDS[level] ?? LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1];
}

export function getLevelProgress(xp: number): number {
  const level = getLevel(xp);
  const currentThreshold = LEVEL_THRESHOLDS[level - 1] ?? 0;
  const nextThreshold = LEVEL_THRESHOLDS[level] ?? currentThreshold + 1000;
  return ((xp - currentThreshold) / (nextThreshold - currentThreshold)) * 100;
}

export function getXpForPriority(
  priority: "low" | "medium" | "high" | "urgent"
): number {
  switch (priority) {
    case "urgent":
      return 200;
    case "high":
      return 100;
    case "medium":
      return 50;
    case "low":
      return 25;
  }
}

export function getLevelBadge(level: number): string {
  if (level >= 10) return "🏆 Legend";
  if (level >= 8) return "💎 Expert";
  if (level >= 6) return "🥇 Pro";
  if (level >= 4) return "🥈 Advanced";
  if (level >= 2) return "🥉 Apprentice";
  return "⭐ Starter";
}

// ─── Formatting Helpers ──────────────────────────────────────────────────────

export function formatCurrency(amount: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(
    amount
  );
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(" ");
}

export function getPriorityColor(
  priority: "low" | "medium" | "high" | "urgent"
): string {
  switch (priority) {
    case "urgent":
      return "text-red-600 bg-red-50";
    case "high":
      return "text-orange-600 bg-orange-50";
    case "medium":
      return "text-yellow-600 bg-yellow-50";
    case "low":
      return "text-green-600 bg-green-50";
  }
}

export function getStatusColor(
  status: "todo" | "in_progress" | "review" | "done"
): string {
  switch (status) {
    case "done":
      return "text-green-700 bg-green-100";
    case "review":
      return "text-purple-700 bg-purple-100";
    case "in_progress":
      return "text-blue-700 bg-blue-100";
    case "todo":
      return "text-gray-700 bg-gray-100";
  }
}
