import { useState, useEffect, useCallback } from "react";
import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  doc,
  updateDoc,
  serverTimestamp,
  orderBy,
} from "firebase/firestore";
import { db } from "../services/firebase";

export default function useJobs(user) {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchJobs = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const q = query(
        collection(db, "jobs"),
        where("userId", "==", user.uid),
        orderBy("createdAt", "desc")
      );
      const snapshot = await getDocs(q);
      setJobs(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
    } catch (err) {
      setError("Failed to load jobs. Please refresh.");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const addJob = async (jobData) => {
    const optimisticId = `optimistic-${Date.now()}`;
    const optimisticJob = {
      id: optimisticId,
      ...jobData,
      userId: user.uid,
      createdAt: { toDate: () => new Date() },
    };
    setJobs((prev) => [optimisticJob, ...prev]);
    try {
      const docRef = await addDoc(collection(db, "jobs"), {
        ...jobData,
        userId: user.uid,
        createdAt: serverTimestamp(),
      });
      setJobs((prev) =>
        prev.map((j) => (j.id === optimisticId ? { ...j, id: docRef.id } : j))
      );
    } catch (err) {
      setJobs((prev) => prev.filter((j) => j.id !== optimisticId));
      throw err;
    }
  };

  const updateJobStatus = async (jobId, newStatus) => {
    await updateDoc(doc(db, "jobs", jobId), { status: newStatus });
    setJobs((prev) =>
      prev.map((j) => (j.id === jobId ? { ...j, status: newStatus } : j))
    );
  };

  return { jobs, loading, error, addJob, updateJobStatus };
}
