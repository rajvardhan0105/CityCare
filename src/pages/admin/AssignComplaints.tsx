import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Loader2, UserCheck } from "lucide-react";
import { toast } from "sonner";
import { EmptyState } from "@/components/common/EmptyState";
import { Loader } from "@/components/common/Loader";
import { PriorityBadge, StatusBadge } from "@/components/complaints/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useComplaints } from "@/hooks/useComplaints";
import { updateComplaintStatus } from "@/services/complaintService";
import { subscribeDepartments } from "@/services/departmentService";
import type { Complaint } from "@/types/complaint.types";
import type { Department } from "@/types/department.types";
import { extractFirebaseErrorMessage } from "@/utils/helpers";

export function AssignComplaints() {
  const { complaints, loading } = useComplaints({ mode: "admin" });
  const [departments, setDepartments] = useState<Department[]>([]);
  const [selected, setSelected] = useState<Complaint | null>(null);
  const [departmentId, setDepartmentId] = useState("");
  const [staffId, setStaffId] = useState("");
  const [remarks, setRemarks] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const unsub = subscribeDepartments(setDepartments);
    return () => unsub();
  }, []);

  const queue = useMemo(() => complaints.filter((c) => c.status === "Submitted" || c.status === "Under Review" || !c.departmentId), [complaints]);
  const selectedDept = departments.find((d) => d.departmentId === departmentId);

  const handleSelect = (item: Complaint) => {
    setSelected(item);
    setDepartmentId(item.departmentId || "");
    setStaffId(item.assignedStaffId || "");
    setRemarks("Assigned to municipal department for field inspection.");
  };

  const handleAssign = async (e: FormEvent) => {
    e.preventDefault();
    if (!selected || !departmentId) { toast.error("Select a complaint and target department."); return; }
    setSubmitting(true);
    try {
      await updateComplaintStatus({ complaintId: selected.complaintId, newStatus: "Assigned", departmentId, assignedStaffId: staffId || null, remarks: remarks.trim() || "Assigned to department." });
      toast.success(`Complaint ${selected.complaintId} assigned.`);
      setSelected(null);
      setRemarks("");
    } catch (err) {
      toast.error(extractFirebaseErrorMessage(err, "Assignment failed."));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader label="Loading assignment queue..." />;

  return (
    <div className="space-y-6">
      <div><h2 className="text-2xl font-bold text-slate-900">Assign Complaints</h2><p className="text-sm text-muted-foreground">Route pending or unassigned citizen reports to municipal departments & staff</p></div>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          {queue.length === 0 ? (
            <EmptyState title="All caught up!" description="Every submitted complaint has been assigned to a department." />
          ) : (
            queue.map((item) => {
              const active = selected?.complaintId === item.complaintId;
              return (
                <button key={item.complaintId} type="button" onClick={() => handleSelect(item)} className={`w-full rounded-xl border bg-white p-4 text-left transition-all hover:shadow-sm ${active ? "border-primary ring-2 ring-primary/20" : ""}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-primary">{item.complaintId}</span>
                    <div className="flex items-center gap-2"><PriorityBadge priority={item.priority} /><StatusBadge status={item.status} /></div>
                  </div>
                  <p className="mt-1.5 font-semibold text-slate-900">{item.title}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{item.category} • {item.location}</p>
                </button>
              );
            })
          )}
        </div>
        <div>
          <Card className="sticky top-24">
            <CardHeader><CardTitle>Dispatch Assignment</CardTitle></CardHeader>
            <CardContent>
              {!selected ? (
                <p className="text-sm text-muted-foreground">Select a complaint from the queue to assign a department and officer.</p>
              ) : (
                <form onSubmit={handleAssign} className="space-y-4">
                  <div className="rounded-lg bg-slate-50 p-3 text-xs"><p className="font-mono font-bold text-primary">{selected.complaintId}</p><p className="mt-1 font-medium text-slate-900">{selected.title}</p></div>
                  <div className="space-y-1.5">
                    <Label>Department</Label>
                    <Select value={departmentId} onChange={(e) => { setDepartmentId(e.target.value); setStaffId(""); }}>
                      <option value="">-- Choose Department --</option>
                      {departments.map((d) => <option key={d.departmentId} value={d.departmentId}>{d.name}</option>)}
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Field Officer (Optional)</Label>
                    <Select value={staffId} disabled={!selectedDept} onChange={(e) => setStaffId(e.target.value)}>
                      <option value="">-- Unassigned --</option>
                      {(selectedDept?.assignedStaff ?? []).map((staff) => <option key={staff.staffId} value={staff.staffId}>{staff.name}</option>)}
                    </Select>
                  </div>
                  <div className="space-y-1.5"><Label>Assignment Notes</Label><Textarea rows={3} value={remarks} onChange={(e) => setRemarks(e.target.value)} /></div>
                  <Button type="submit" className="w-full" disabled={submitting}>{submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserCheck className="h-4 w-4" />}{submitting ? "Assigning..." : "Confirm Assignment"}</Button>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
