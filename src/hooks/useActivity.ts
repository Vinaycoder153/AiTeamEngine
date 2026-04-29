"use client";
import { useState, useEffect } from "react";
import { collection, query, where, onSnapshot, orderBy } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { ActivityLog } from "@/types";

export function useActivity(teamId?: string, userId?: string, limitCount = 20) {
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!teamId && !userId) {
      setLoading(false);
      return;
    }

    const constraints = teamId
      ? [where("teamId", "==", teamId), orderBy("timestamp", "desc")]
      : [where("userId", "==", userId), orderBy("timestamp", "desc")];

    const q = query(collection(db, "activity_logs"), ...constraints);
    const unsub = onSnapshot(q, (snap) => {
      const data = snap.docs
        .slice(0, limitCount)
        .map((d) => ({ id: d.id, ...d.data() })) as ActivityLog[];
      setActivities(data);
      setLoading(false);
    });
    return unsub;
  }, [teamId, userId, limitCount]);

  return { activities, loading };
}
