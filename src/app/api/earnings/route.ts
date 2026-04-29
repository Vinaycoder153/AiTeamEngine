import { NextRequest, NextResponse } from "next/server";
import { adminDb, adminAuth } from "@/lib/firebase/admin";
import { ApiResponse, Earning } from "@/types";

async function verifyToken(req: NextRequest): Promise<string> {
  const token = req.headers.get("authorization")?.replace("Bearer ", "");
  if (!token) throw new Error("Unauthorized");
  const decoded = await adminAuth.verifyIdToken(token);
  return decoded.uid;
}

// GET /api/earnings
export async function GET(req: NextRequest) {
  try {
    const uid = await verifyToken(req);
    const { searchParams } = new URL(req.url);
    const teamId = searchParams.get("teamId");

    let q = adminDb.collection("earnings").orderBy("date", "desc");

    if (teamId) {
      q = q.where("teamId", "==", teamId) as typeof q;
    } else {
      q = q.where("userId", "==", uid) as typeof q;
    }

    const snap = await q.get();
    const earnings = snap.docs.map((d) => ({ id: d.id, ...d.data() })) as Earning[];

    // Calculate totals
    const totalIncome = earnings
      .filter((e) => e.type !== "expense")
      .reduce((s, e) => s + e.amount, 0);
    const totalExpenses = earnings
      .filter((e) => e.type === "expense")
      .reduce((s, e) => s + e.amount, 0);

    return NextResponse.json({
      data: earnings,
      meta: { totalIncome, totalExpenses, net: totalIncome - totalExpenses },
    });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 401 });
  }
}

// POST /api/earnings
export async function POST(req: NextRequest) {
  try {
    const uid = await verifyToken(req);
    const body = await req.json();

    const earning = {
      ...body,
      userId: uid,
      createdAt: new Date().toISOString(),
    };

    const ref = await adminDb.collection("earnings").add(earning);

    await adminDb.collection("activity_logs").add({
      type: "earning_added",
      userId: uid,
      teamId: body.teamId ?? null,
      metadata: { amount: body.amount, type: body.type, description: body.description },
      timestamp: new Date().toISOString(),
    });

    return NextResponse.json(
      { data: { id: ref.id, ...earning } } as ApiResponse<Earning>,
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 });
  }
}
