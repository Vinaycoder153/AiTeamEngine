import { NextRequest, NextResponse } from "next/server";
import { adminDb, adminAuth } from "@/lib/firebase/admin";
import { generateTasks, breakdownTask, prioritizeTasks } from "@/lib/ai/taskGenerator";
import { ApiResponse } from "@/types";

async function verifyToken(req: NextRequest): Promise<string> {
  const token = req.headers.get("authorization")?.replace("Bearer ", "");
  if (!token) throw new Error("Unauthorized");
  const decoded = await adminAuth.verifyIdToken(token);
  return decoded.uid;
}

// POST /api/ai/generate
export async function POST(req: NextRequest) {
  try {
    const uid = await verifyToken(req);
    const { action, context, count, taskTitle, taskDescription, tasks } =
      await req.json();

    let result;

    switch (action) {
      case "generate":
        result = await generateTasks(context ?? "General productivity", count ?? 5);
        await adminDb.collection("activity_logs").add({
          type: "ai_task_generated",
          userId: uid,
          metadata: { count: result.length, context },
          timestamp: new Date().toISOString(),
        });
        break;

      case "breakdown":
        result = await breakdownTask(taskTitle ?? "", taskDescription ?? "");
        break;

      case "prioritize":
        result = await prioritizeTasks(tasks ?? []);
        break;

      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    return NextResponse.json({ data: result } as ApiResponse<typeof result>);
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message } as ApiResponse<null>,
      { status: 400 }
    );
  }
}
