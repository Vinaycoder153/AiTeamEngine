// ─── User & Auth ────────────────────────────────────────────────────────────

export type UserRole = "admin" | "member" | "viewer";

export interface User {
  id: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: UserRole;
  teamId?: string;
  xp: number;
  level: number;
  energyProfile: EnergyProfile;
  createdAt: string;
  updatedAt: string;
}

export interface EnergyProfile {
  peakHours: number[];   // e.g. [9, 10, 11]
  lowHours: number[];    // e.g. [14, 15]
  timezone: string;
}

// ─── Teams ───────────────────────────────────────────────────────────────────

export interface Team {
  id: string;
  name: string;
  description?: string;
  ownerId: string;
  memberIds: string[];
  createdAt: string;
  updatedAt: string;
}

// ─── Tasks ───────────────────────────────────────────────────────────────────

export type TaskStatus = "todo" | "in_progress" | "review" | "done";
export type TaskPriority = "low" | "medium" | "high" | "urgent";
export type EnergyLevel = "low" | "medium" | "high";

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  energyRequired: EnergyLevel;
  estimatedMinutes: number;
  actualMinutes?: number;
  xpReward: number;
  assigneeId?: string;
  teamId?: string;
  clientId?: string;
  dueDate?: string;
  tags: string[];
  aiGenerated: boolean;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskInput {
  title: string;
  description?: string;
  priority: TaskPriority;
  energyRequired: EnergyLevel;
  estimatedMinutes: number;
  assigneeId?: string;
  clientId?: string;
  dueDate?: string;
  tags?: string[];
}

// ─── Earnings & Clients ──────────────────────────────────────────────────────

export type EarningType = "invoice" | "payment" | "expense";

export interface Client {
  id: string;
  name: string;
  email?: string;
  company?: string;
  hourlyRate: number;
  currency: string;
  teamId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Earning {
  id: string;
  type: EarningType;
  amount: number;
  currency: string;
  description: string;
  clientId?: string;
  taskId?: string;
  userId: string;
  teamId?: string;
  date: string;
  createdAt: string;
}

// ─── Activity Log ────────────────────────────────────────────────────────────

export type ActivityType =
  | "task_created"
  | "task_completed"
  | "task_updated"
  | "user_joined"
  | "xp_earned"
  | "level_up"
  | "earning_added"
  | "ai_task_generated";

export interface ActivityLog {
  id: string;
  type: ActivityType;
  userId: string;
  teamId?: string;
  metadata: Record<string, unknown>;
  timestamp: string;
}

// ─── Gamification ────────────────────────────────────────────────────────────

export interface LeaderboardEntry {
  userId: string;
  displayName: string;
  photoURL?: string;
  xp: number;
  level: number;
  tasksCompleted: number;
  rank: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  xpReward: number;
  condition: string;
}

// ─── Schedule ────────────────────────────────────────────────────────────────

export interface ScheduleSlot {
  hour: number;
  energyLevel: EnergyLevel;
  tasks: Task[];
}

export interface DailySchedule {
  date: string;
  userId: string;
  slots: ScheduleSlot[];
}

// ─── API Response ────────────────────────────────────────────────────────────

export interface ApiResponse<T> {
  data: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}
