import { NextRequest, NextResponse } from "next/server";
import { adminDb, adminAuth } from "@/lib/firebase/admin";
import { ApiResponse, Task } from "@/types";
import { getLevel } from "@/lib/utils";

async function verifyToken(req: NextRequest): Promise<string> {
  const token = req.headers.get("authorization")?.replace("Bearer ", "");
  if (!token) throw new Error("Unauthorized");
  const decoded = await adminAuth.verifyIdToken(token);
  return decoded.uid;
}

// GET /api/tasks/[id]
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await verifyToken(req);
    const { id } = await params;
    const snap = await adminDb.collection("tasks").doc(id).get();
    if (!snap.exists) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json({ data: { id: snap.id, ...snap.data() } } as ApiResponse<Task>);
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 });
  }
}

// PATCH /api/tasks/[id]
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const uid = await verifyToken(req);
    const { id } = await params;
    const body = await req.json();

    const updates: Record<string, unknown> = { ...body, updatedAt: new Date().toISOString() };

    // Handle task completion: award XP
    if (body.status === "done") {
      const taskSnap = await adminDb.collection("tasks").doc(id).get();
      const task = taskSnap.data() as Task;

      if (task && task.status !== "done") {
        updates.completedAt = new Date().toISOString();

        // Update user XP
        const userRef = adminDb.collection("users").doc(uid);
        const userSnap = await userRef.get();
        if (userSnap.exists) {
          const userData = userSnap.data()!;
          const newXp = (userData.xp ?? 0) + (task.xpReward ?? 50);
          const newLevel = getLevel(newXp);
          const oldLevel = userData.level ?? 1;

          await userRef.update({ xp: newXp, level: newLevel, updatedAt: new Date().toISOString() });

          // Log XP and possible level-up
          await adminDb.collection("activity_logs").add({
            type: "xp_earned",
            userId: uid,
            teamId: task.teamId ?? null,
            metadata: { xp: task.xpReward, taskId: id, taskTitle: task.title },
            timestamp: new Date().toISOString(),
          });

          if (newLevel > oldLevel) {
            await adminDb.collection("activity_logs").add({
              type: "level_up",
              userId: uid,
              teamId: task.teamId ?? null,
              metadata: { newLevel, oldLevel },
              timestamp: new Date().toISOString(),
            });
          }
        }

        await adminDb.collection("activity_logs").add({
          type: "task_completed",
          userId: uid,
          teamId: task.teamId ?? null,
          metadata: { taskId: id, taskTitle: task.title },
          timestamp: new Date().toISOString(),
        });
      }
    }

    await adminDb.collection("tasks").doc(id).update(updates);
    const updated = await adminDb.collection("tasks").doc(id).get();

    return NextResponse.json({ data: { id: updated.id, ...updated.data() } } as ApiResponse<Task>);
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 });
  }
}

// DELETE /api/tasks/[id]
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await verifyToken(req);
    const { id } = await params;
    await adminDb.collection("tasks").doc(id).delete();
    return NextResponse.json({ data: null, message: "Task deleted" });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 });
  }
}
