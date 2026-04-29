import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  QueryConstraint,
  DocumentData,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import { db } from "./client";

// ─── Collections ─────────────────────────────────────────────────────────────

export const COLLECTIONS = {
  USERS: "users",
  TEAMS: "teams",
  TASKS: "tasks",
  EARNINGS: "earnings",
  CLIENTS: "clients",
  ACTIVITY_LOGS: "activity_logs",
  ACHIEVEMENTS: "achievements",
} as const;

// ─── Generic Helpers ─────────────────────────────────────────────────────────

function convertTimestamps(data: DocumentData): DocumentData {
  const result: DocumentData = {};
  for (const key in data) {
    const value = data[key];
    if (value instanceof Timestamp) {
      result[key] = value.toDate().toISOString();
    } else if (value && typeof value === "object" && !Array.isArray(value)) {
      result[key] = convertTimestamps(value);
    } else {
      result[key] = value;
    }
  }
  return result;
}

export async function getDocument<T>(
  collectionName: string,
  docId: string
): Promise<T | null> {
  const ref = doc(db, collectionName, docId);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return { id: snap.id, ...convertTimestamps(snap.data()) } as T;
}

export async function queryDocuments<T>(
  collectionName: string,
  constraints: QueryConstraint[]
): Promise<T[]> {
  const ref = collection(db, collectionName);
  const q = query(ref, ...constraints);
  const snap = await getDocs(q);
  return snap.docs.map(
    (d) => ({ id: d.id, ...convertTimestamps(d.data()) } as T)
  );
}

export async function createDocument<T>(
  collectionName: string,
  data: Omit<T, "id">
): Promise<T> {
  const ref = collection(db, collectionName);
  const docRef = await addDoc(ref, {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  const snap = await getDoc(docRef);
  return { id: snap.id, ...convertTimestamps(snap.data()!) } as T;
}

export async function updateDocument(
  collectionName: string,
  docId: string,
  data: Partial<DocumentData>
): Promise<void> {
  const ref = doc(db, collectionName, docId);
  await updateDoc(ref, { ...data, updatedAt: serverTimestamp() });
}

export async function deleteDocument(
  collectionName: string,
  docId: string
): Promise<void> {
  await deleteDoc(doc(db, collectionName, docId));
}

export { where, orderBy, limit };
