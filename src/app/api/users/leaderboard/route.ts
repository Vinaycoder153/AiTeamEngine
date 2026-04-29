import { NextRequest, NextResponse } from "next/server";
import { adminDb, adminAuth } from "@/lib/firebase/admin";
import { LeaderboardEntry } from "@/types";

async function verifyToken(req: NextRequest): Promise<string> {
  const token = req.headers.get("authorization")?.replace("Bearer ", "");
  if (!token) throw new Error("Unauthorized");
  const decoded = await adminAuth.verifyIdToken(token);
  return decoded.uid;
}

// GET /api/users/leaderboard
export async function GET(req: NextRequest) {
  try {
    await verifyToken(req);
    const { searchParams } = new URL(req.url);
    const teamId = searchParams.get("teamId");
    const limitCount = parseInt(searchParams.get("limit") ?? "10");

    let usersSnap;
    if (teamId) {
      usersSnap = await adminDb
        .collection("users")
        .where("teamId", "==", teamId)
        .orderBy("xp", "desc")
        .limit(limitCount)
        .get();
    } else {
      usersSnap = await adminDb
        .collection("users")
        .orderBy("xp", "desc")
        .limit(limitCount)
        .get();
    }

    const leaderboard: LeaderboardEntry[] = usersSnap.docs.map((d, i) => {
      const data = d.data();
      return {
        userId: d.id,
        displayName: data.displayName ?? "Anonymous",
        photoURL: data.photoURL,
        xp: data.xp ?? 0,
        level: data.level ?? 1,
        tasksCompleted: data.tasksCompleted ?? 0,
        rank: i + 1,
      };
    });

    return NextResponse.json({ data: leaderboard });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 401 });
  }
}
