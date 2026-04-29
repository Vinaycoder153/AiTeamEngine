import { NextRequest, NextResponse } from "next/server";
import { adminDb, adminAuth } from "@/lib/firebase/admin";
import { ActivityLog } from "@/types";

async function verifyToken(req: NextRequest): Promise<string> {
  const token = req.headers.get("authorization")?.replace("Bearer ", "");
  if (!token) throw new Error("Unauthorized");
  const decoded = await adminAuth.verifyIdToken(token);
  return decoded.uid;
}

// GET /api/activity
export async function GET(req: NextRequest) {
  try {
    const uid = await verifyToken(req);
    const { searchParams } = new URL(req.url);
    const teamId = searchParams.get("teamId");
    const limit = parseInt(searchParams.get("limit") ?? "20");

    let q = adminDb.collection("activity_logs").orderBy("timestamp", "desc").limit(limit);

    if (teamId) {
      q = q.where("teamId", "==", teamId) as typeof q;
    } else {
      q = q.where("userId", "==", uid) as typeof q;
    }

    const snap = await q.get();
    const logs = snap.docs.map((d) => ({ id: d.id, ...d.data() })) as ActivityLog[];

    return NextResponse.json({ data: logs });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 401 });
  }
}
