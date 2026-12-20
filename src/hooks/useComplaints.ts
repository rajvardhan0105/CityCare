import { useEffect, useState } from "react";
import { subscribeAllComplaints, subscribeCitizenComplaints } from "@/services/complaintService";
import type { Complaint } from "@/types/complaint.types";

export function useComplaints(options: { mode: "citizen" | "admin"; userId?: string }) {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (options.mode === "citizen" && !options.userId) {
      setComplaints([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    const onData = (items: Complaint[]) => {
      setComplaints(items);
      setLoading(false);
    };
    const onErr = (err: Error) => {
      setError(err.message);
      setLoading(false);
    };
    const unsubscribe =
      options.mode === "admin"
        ? subscribeAllComplaints(onData, onErr)
        : subscribeCitizenComplaints(options.userId!, onData, onErr);
    return () => unsubscribe();
  }, [options.mode, options.userId]);

  return { complaints, loading, error };
}
