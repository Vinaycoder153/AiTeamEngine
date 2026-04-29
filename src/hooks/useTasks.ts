"use client";
import { useState, useEffect, useCallback } from "react";
import { collection, query, where, onSnapshot, orderBy } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { Task, TaskStatus } from "@/types";
import { useTaskStore } from "@/store/taskStore";

export function useTasks(userId?: string, teamId?: string) {
  const { tasks, setTasks, setLoading, filter } = useTaskStore();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId && !teamId) return;
    if (typeof window === "undefined") return;

    setLoading(true);
    const constraints = teamId
      ? [where("teamId", "==", teamId), orderBy("createdAt", "desc")]
      : [where("assigneeId", "==", userId), orderBy("createdAt", "desc")];

    const q = query(collection(db, "tasks"), ...constraints);
    const unsub = onSnapshot(
      q,
      (snap) => {
        const data = snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        })) as Task[];
        setTasks(data);
        setLoading(false);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      }
    );
    return unsub;
  }, [userId, teamId, setTasks, setLoading]);

  const filteredTasks = tasks.filter((t) => {
    if (filter.status && t.status !== filter.status) return false;
    if (filter.assigneeId && t.assigneeId !== filter.assigneeId) return false;
    if (filter.search) {
      const q = filter.search.toLowerCase();
      return (
        t.title.toLowerCase().includes(q) ||
        t.description?.toLowerCase().includes(q) ||
        false
      );
    }
    return true;
  });

  return { tasks: filteredTasks, allTasks: tasks, error };
}
