import { NextRequest, NextResponse } from "next/server";
import { adminDb, adminAuth } from "@/lib/firebase/admin";
import { ApiResponse, Team } from "@/types";

async function verifyToken(req: NextRequest): Promise<string> {
  const token = req.headers.get("authorization")?.replace("Bearer ", "");
  if (!token) throw new Error("Unauthorized");
  const decoded = await adminAuth.verifyIdToken(token);
  return decoded.uid;
}

// GET /api/teams
export async function GET(req: NextRequest) {
  try {
    const uid = await verifyToken(req);
    const snap = await adminDb
      .collection("teams")
      .where("memberIds", "array-contains", uid)
      .get();
    const teams = snap.docs.map((d) => ({ id: d.id, ...d.data() })) as Team[];
    return NextResponse.json({ data: teams } as ApiResponse<Team[]>);
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 401 });
  }
}

// POST /api/teams
export async function POST(req: NextRequest) {
  try {
    const uid = await verifyToken(req);
    const body = await req.json();

    const team = {
      name: body.name,
      description: body.description ?? "",
      ownerId: uid,
      memberIds: [uid],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const ref = await adminDb.collection("teams").add(team);

    // Update user's teamId
    await adminDb.collection("users").doc(uid).update({
      teamId: ref.id,
      updatedAt: new Date().toISOString(),
    });

    await adminDb.collection("activity_logs").add({
      type: "user_joined",
      userId: uid,
      teamId: ref.id,
      metadata: { teamName: body.name },
      timestamp: new Date().toISOString(),
    });

    return NextResponse.json(
      { data: { id: ref.id, ...team } } as ApiResponse<Team>,
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 });
  }
}
