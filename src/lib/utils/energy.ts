import { EnergyLevel, Task, ScheduleSlot } from "@/types";

export const ENERGY_HOURS: Record<string, EnergyLevel> = {
  "6": "low",
  "7": "medium",
  "8": "medium",
  "9": "high",
  "10": "high",
  "11": "high",
  "12": "medium",
  "13": "low",
  "14": "low",
  "15": "medium",
  "16": "medium",
  "17": "medium",
  "18": "low",
  "19": "low",
  "20": "low",
};

export function getEnergyForHour(
  hour: number,
  peakHours?: number[],
  lowHours?: number[]
): EnergyLevel {
  if (peakHours?.includes(hour)) return "high";
  if (lowHours?.includes(hour)) return "low";
  return ENERGY_HOURS[String(hour)] ?? "medium";
}

export function scheduleTasksByEnergy(
  tasks: Task[],
  peakHours?: number[],
  lowHours?: number[]
): ScheduleSlot[] {
  const workHours = Array.from({ length: 14 }, (_, i) => i + 6); // 6am–8pm
  const slots: ScheduleSlot[] = workHours.map((hour) => ({
    hour,
    energyLevel: getEnergyForHour(hour, peakHours, lowHours),
    tasks: [],
  }));

  const pendingTasks = [...tasks].sort((a, b) => {
    const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 };
    return priorityOrder[a.priority] - priorityOrder[b.priority];
  });

  // Match high-energy tasks to peak hours
  for (const task of pendingTasks) {
    const targetSlot = slots.find(
      (s) => s.energyLevel === task.energyRequired
    );
    if (targetSlot) {
      targetSlot.tasks.push(task);
    } else {
      // Fall back to any available slot
      const fallback = slots.find((s) => s.energyLevel !== "low");
      if (fallback) fallback.tasks.push(task);
    }
  }

  return slots;
}

export function formatHour(hour: number): string {
  const ampm = hour >= 12 ? "PM" : "AM";
  const h = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
  return `${h}:00 ${ampm}`;
}

export function getEnergyColor(level: EnergyLevel): string {
  switch (level) {
    case "high":
      return "bg-green-100 border-green-400 text-green-800";
    case "medium":
      return "bg-yellow-100 border-yellow-400 text-yellow-800";
    case "low":
      return "bg-red-100 border-red-400 text-red-800";
  }
}
