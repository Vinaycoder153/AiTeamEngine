import { NextRequest, NextResponse } from "next/server";
import { adminDb, adminAuth } from "@/lib/firebase/admin";
import { ApiResponse, User } from "@/types";

async function verifyToken(req: NextRequest): Promise<string> {
  const token = req.headers.get("authorization")?.replace("Bearer ", "");
  if (!token) throw new Error("Unauthorized");
  const decoded = await adminAuth.verifyIdToken(token);
  return decoded.uid;
}

// GET /api/users/me
export async function GET(req: NextRequest) {
  try {
    const uid = await verifyToken(req);
    const snap = await adminDb.collection("users").doc(uid).get();
    if (!snap.exists) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    return NextResponse.json({
      data: { id: snap.id, ...snap.data() },
    } as ApiResponse<User>);
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 401 });
  }
}

// PATCH /api/users/me
export async function PATCH(req: NextRequest) {
  try {
    const uid = await verifyToken(req);
    const body = await req.json();

    // Only allow updating safe fields
    const allowed = ["displayName", "photoURL", "energyProfile"];
    const updates: Record<string, unknown> = { updatedAt: new Date().toISOString() };
    for (const key of allowed) {
      if (key in body) updates[key] = body[key];
    }

    await adminDb.collection("users").doc(uid).update(updates);
    const updated = await adminDb.collection("users").doc(uid).get();

    return NextResponse.json({
      data: { id: updated.id, ...updated.data() },
    } as ApiResponse<User>);
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 });
  }
}
