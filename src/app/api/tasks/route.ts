import { NextRequest, NextResponse } from "next/server";
import { adminDb, adminAuth } from "@/lib/firebase/admin";
import { ApiResponse, Task, PaginatedResponse } from "@/types";

async function verifyToken(req: NextRequest): Promise<string> {
  const token = req.headers.get("authorization")?.replace("Bearer ", "");
  if (!token) throw new Error("Unauthorized");
  const decoded = await adminAuth.verifyIdToken(token);
  return decoded.uid;
}

// GET /api/tasks
export async function GET(req: NextRequest) {
  try {
    const uid = await verifyToken(req);
    const { searchParams } = new URL(req.url);
    const teamId = searchParams.get("teamId");
    const status = searchParams.get("status");
    const page = parseInt(searchParams.get("page") ?? "1");
    const limit = parseInt(searchParams.get("limit") ?? "20");

    let q = adminDb.collection("tasks").orderBy("createdAt", "desc");

    if (teamId) {
      q = q.where("teamId", "==", teamId) as typeof q;
    } else {
      q = q.where("assigneeId", "==", uid) as typeof q;
    }

    if (status) {
      q = q.where("status", "==", status) as typeof q;
    }

    const snapshot = await q.limit(limit).get();
    const tasks = snapshot.docs.map((d) => ({ id: d.id, ...d.data() })) as Task[];

    const response: PaginatedResponse<Task> = {
      data: tasks,
      total: tasks.length,
      page,
      limit,
      hasMore: tasks.length === limit,
    };

    return NextResponse.json(response);
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message } as ApiResponse<null>,
      { status: 401 }
    );
  }
}

// POST /api/tasks
export async function POST(req: NextRequest) {
  try {
    const uid = await verifyToken(req);
    const body = await req.json();

    const task = {
      ...body,
      assigneeId: body.assigneeId ?? uid,
      status: "todo",
      aiGenerated: body.aiGenerated ?? false,
      xpReward: body.xpReward ?? 50,
      tags: body.tags ?? [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const ref = await adminDb.collection("tasks").add(task);

    // Log activity
    await adminDb.collection("activity_logs").add({
      type: "task_created",
      userId: uid,
      teamId: body.teamId ?? null,
      metadata: { taskId: ref.id, taskTitle: body.title },
      timestamp: new Date().toISOString(),
    });

    return NextResponse.json(
      { data: { id: ref.id, ...task } } as ApiResponse<Task>,
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message } as ApiResponse<null>,
      { status: 400 }
    );
  }
}
