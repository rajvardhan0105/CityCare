import { useEffect, useState, type FormEvent } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { Loader } from "@/components/common/Loader";
import { ComplaintDetails } from "@/components/complaints/ComplaintDetails";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import { useComplaints } from "@/hooks/useComplaints";
import { subscribeComplaintById, subscribeStatusHistory } from "@/services/complaintService";
import { subscribeDepartments } from "@/services/departmentService";
import type { Complaint, StatusHistoryEntry } from "@/types/complaint.types";
import type { Department } from "@/types/department.types";

export function TrackComplaint() {
  const { complaintId: routeId } = useParams<{ complaintId?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { firebaseUser } = useAuth();
  const { complaints: ownComplaints } = useComplaints({ mode: "citizen", userId: firebaseUser?.uid });

  const initialId = routeId || searchParams.get("id") || "";
  const [queryInput, setQueryInput] = useState(initialId);
  const [activeId, setActiveId] = useState(initialId);
  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [history, setHistory] = useState<StatusHistoryEntry[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(Boolean(initialId));

  useEffect(() => {
    const target = routeId || searchParams.get("id") || "";
    if (target) { setQueryInput(target); setActiveId(target); }
  }, [routeId, searchParams]);

  useEffect(() => {
    const unsubDepts = subscribeDepartments(setDepartments);
    return () => unsubDepts();
  }, []);

  useEffect(() => {
    if (!activeId) { setComplaint(null); setHistory([]); setLoading(false); return; }
    setLoading(true);
    const unsubComplaint = subscribeComplaintById(activeId.trim(), (doc) => { setComplaint(doc); setLoading(false); }, () => { setComplaint(null); setLoading(false); });
    const unsubHistory = subscribeStatusHistory(activeId.trim(), setHistory);
    return () => { unsubComplaint(); unsubHistory(); };
  }, [activeId]);

  const handleTrackSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = queryInput.trim().toUpperCase();
    if (!trimmed) return;
    setActiveId(trimmed);
    setSearchParams({ id: trimmed });
  };

  const matchedDepartment = departments.find((d) => d.departmentId === complaint?.departmentId);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Track Complaint Status</h2>
        <p className="text-sm text-muted-foreground">Enter your CityCare reference ID (e.g., CC-2026-0001) to view live progress.</p>
      </div>
      <form onSubmit={handleTrackSubmit} className="flex flex-wrap gap-3 rounded-xl border bg-white p-4">
        <div className="relative min-w-[240px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input value={queryInput} onChange={(e) => setQueryInput(e.target.value)} placeholder="Enter Complaint ID (e.g., CC-2026-0001)" className="pl-9 font-mono" />
        </div>
        <Button type="submit">Track Issue</Button>
      </form>
      {ownComplaints.length > 0 && !activeId && (
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span>Quick select yours:</span>
          {ownComplaints.slice(0, 5).map((item) => (
            <button key={item.complaintId} type="button" onClick={() => { setQueryInput(item.complaintId); setActiveId(item.complaintId); setSearchParams({ id: item.complaintId }); }} className="rounded-full border bg-white px-3 py-1 font-mono font-medium text-primary hover:bg-sky-50">
              {item.complaintId}
            </button>
          ))}
        </div>
      )}
      {loading ? <Loader label="Fetching live complaint details..." /> : activeId && !complaint ? <EmptyState title={`No record accessible for "${activeId}"`} description="Verify the reference ID or ensure you are signed in with the account that submitted this complaint." /> : complaint ? <ComplaintDetails complaint={complaint} history={history} department={matchedDepartment} /> : <EmptyState title="Enter a Complaint ID to inspect" description="Track real-time status transitions, department assignment, map coordinates, and audit remarks." />}
    </div>
  );
}
