"use client";
import { useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase/client";
import { useAuthStore } from "@/store/authStore";
import { User } from "@/types";

export function useAuth() {
  const { user, loading, error, login, register, loginWithGoogle, logout, setUser, setLoading, clearError } =
    useAuthStore();

  useEffect(() => {
    if (typeof window === "undefined") return;

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userDoc = await getDoc(doc(db, "users", firebaseUser.uid));
        if (userDoc.exists()) {
          setUser({ id: firebaseUser.uid, ...userDoc.data() } as User);
        } else {
          setUser({
            id: firebaseUser.uid,
            email: firebaseUser.email ?? "",
            displayName: firebaseUser.displayName ?? "User",
            photoURL: firebaseUser.photoURL ?? undefined,
            role: "member",
            xp: 0,
            level: 1,
            energyProfile: {
              peakHours: [9, 10, 11],
              lowHours: [13, 14],
              timezone: "UTC",
            },
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          });
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, [setUser, setLoading]);

  return { user, loading, error, login, register, loginWithGoogle, logout, clearError };
}
