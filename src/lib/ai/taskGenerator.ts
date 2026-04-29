import OpenAI from "openai";
import { CreateTaskInput, TaskPriority, EnergyLevel } from "@/types";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface AITaskSuggestion {
  title: string;
  description: string;
  priority: TaskPriority;
  energyRequired: EnergyLevel;
  estimatedMinutes: number;
  tags: string[];
  xpReward: number;
}

export async function generateTasks(
  context: string,
  count: number = 5
): Promise<AITaskSuggestion[]> {
  const prompt = `You are a productivity AI assistant. Generate ${count} actionable tasks based on the following context:

"${context}"

Return a JSON array of tasks with this exact structure:
[
  {
    "title": "Task title",
    "description": "Brief description",
    "priority": "low|medium|high|urgent",
    "energyRequired": "low|medium|high",
    "estimatedMinutes": 30,
    "tags": ["tag1", "tag2"],
    "xpReward": 50
  }
]

Rules:
- xpReward should be 25-200 based on complexity
- estimatedMinutes should be realistic (15-480)
- energyRequired reflects mental/physical effort needed
- Return ONLY valid JSON, no markdown`;

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    response_format: { type: "json_object" },
    temperature: 0.7,
  });

  const content = response.choices[0]?.message?.content ?? "{}";
  const parsed = JSON.parse(content);

  // Handle both {tasks: [...]} and direct array formats
  const tasks: AITaskSuggestion[] = Array.isArray(parsed)
    ? parsed
    : parsed.tasks ?? [];

  return tasks.slice(0, count);
}

export async function breakdownTask(
  taskTitle: string,
  taskDescription: string
): Promise<AITaskSuggestion[]> {
  const prompt = `Break down the following task into smaller, actionable sub-tasks:

Task: "${taskTitle}"
Description: "${taskDescription}"

Return a JSON array of sub-tasks with this structure:
{
  "tasks": [
    {
      "title": "Sub-task title",
      "description": "Brief description",
      "priority": "low|medium|high|urgent",
      "energyRequired": "low|medium|high",
      "estimatedMinutes": 30,
      "tags": ["tag1"],
      "xpReward": 25
    }
  ]
}

Return ONLY valid JSON.`;

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    response_format: { type: "json_object" },
    temperature: 0.6,
  });

  const content = response.choices[0]?.message?.content ?? "{}";
  const parsed = JSON.parse(content);
  return (parsed.tasks ?? []) as AITaskSuggestion[];
}

export async function prioritizeTasks(
  tasks: CreateTaskInput[]
): Promise<CreateTaskInput[]> {
  if (tasks.length === 0) return tasks;

  const prompt = `You are a productivity expert. Re-prioritize these tasks based on urgency, impact, and energy requirements:

Tasks:
${JSON.stringify(tasks, null, 2)}

Return the same tasks array re-ordered by priority (highest first), with updated priority and energyRequired fields if needed.
Return ONLY a JSON object: {"tasks": [...]}`;

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    response_format: { type: "json_object" },
    temperature: 0.3,
  });

  const content = response.choices[0]?.message?.content ?? "{}";
  const parsed = JSON.parse(content);
  return (parsed.tasks ?? tasks) as CreateTaskInput[];
}
