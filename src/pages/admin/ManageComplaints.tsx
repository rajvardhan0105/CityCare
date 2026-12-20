import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ClockAlert, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { EmptyState } from "@/components/common/EmptyState";
import { Loader } from "@/components/common/Loader";
import { ComplaintDetails } from "@/components/complaints/ComplaintDetails";
import { ComplaintFilters } from "@/components/complaints/ComplaintFilters";
import { ComplaintTable } from "@/components/complaints/ComplaintTable";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useComplaints } from "@/hooks/useComplaints";
import { useDebounce } from "@/hooks/useDebounce";
import { updateStatusSchema, type UpdateStatusFormValues } from "@/schemas/complaintSchema";
import { subscribeComplaintById, subscribeStatusHistory, updateComplaintStatus } from "@/services/complaintService";
import { subscribeDepartments } from "@/services/departmentService";
import type { Complaint, ComplaintFiltersState, ComplaintStatus, StatusHistoryEntry } from "@/types/complaint.types";
import type { Department } from "@/types/department.types";
import { STATUS_TRANSITIONS } from "@/utils/constants";
import { extractFirebaseErrorMessage, getSlaInfo } from "@/utils/helpers";

const initialFilters: ComplaintFiltersState = { search: "", status: "All", category: "All", priority: "All", departmentId: "All" };

function AdminComplaintDetailView({ complaintId, departments }: { complaintId: string; departments: Department[] }) {
  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [history, setHistory] = useState<StatusHistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setLoading(true);
    const unsubDoc = subscribeComplaintById(complaintId, (doc) => { setComplaint(doc); setLoading(false); });
    const unsubHist = subscribeStatusHistory(complaintId, setHistory);
    return () => { unsubDoc(); unsubHist(); };
  }, [complaintId]);

  const allowedNextStatuses = useMemo<ComplaintStatus[]>(() => {
    if (!complaint) return [];
    const next = STATUS_TRANSITIONS[complaint.status] ?? [];
    return [complaint.status, ...next];
  }, [complaint]);

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<UpdateStatusFormValues>({
    resolver: zodResolver(updateStatusSchema),
    values: { newStatus: complaint?.status ?? "Under Review", departmentId: complaint?.departmentId ?? "", assignedStaffId: complaint?.assignedStaffId ?? "", remarks: "" },
  });

  const selectedDeptId = watch("departmentId") || "";
  const selectedDept = departments.find((d) => d.departmentId === selectedDeptId);
  const matchedDept = departments.find((d) => d.departmentId === complaint?.departmentId);

  const onSubmit = async (values: UpdateStatusFormValues) => {
    if (!complaint) return;
    setSaving(true);
    try {
      await updateComplaintStatus({ complaintId: complaint.complaintId, newStatus: values.newStatus, departmentId: values.departmentId || null, assignedStaffId: values.assignedStaffId || null, remarks: values.remarks });
      toast.success(`Complaint ${complaint.complaintId} updated to ${values.newStatus}.`);
      setValue("remarks", "");
    } catch (err) {
      toast.error(extractFirebaseErrorMessage(err, "Failed to update complaint."));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader label="Loading complaint details..." />;
  if (!complaint) return <EmptyState title="Complaint not found" description={`No complaint exists with ID ${complaintId}.`} action={<Link to="/admin/complaints"><Button variant="outline">Back to All Complaints</Button></Link>} />;

  return (
    <div className="space-y-6">
      <Link to="/admin/complaints" className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"><ArrowLeft className="h-4 w-4" />Back to All Complaints</Link>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2"><ComplaintDetails complaint={complaint} history={history} department={matchedDept} /></div>
        <div>
          <Card className="sticky top-24">
            <CardHeader><CardTitle>Update Status & Assignment</CardTitle></CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-1.5"><Label htmlFor="adm-status">Workflow Status</Label><Select id="adm-status" {...register("newStatus")}>{allowedNextStatuses.map((status) => <option key={status} value={status}>{status}</option>)}</Select></div>
                <div className="space-y-1.5">
                  <Label htmlFor="adm-dept">Assign Department</Label>
                  <Select id="adm-dept" {...register("departmentId")} onChange={(e) => { setValue("departmentId", e.target.value); setValue("assignedStaffId", ""); }}>
                    <option value="">-- Unassigned --</option>
                    {departments.map((d) => <option key={d.departmentId} value={d.departmentId}>{d.name}</option>)}
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="adm-staff">Assign Field Staff</Label>
                  <Select id="adm-staff" disabled={!selectedDept} {...register("assignedStaffId")}>
                    <option value="">-- Select Staff --</option>
                    {(selectedDept?.assignedStaff ?? []).map((staff) => <option key={staff.staffId} value={staff.staffId}>{staff.name} ({staff.designation || "Field Officer"})</option>)}
                  </Select>
                </div>
                <div className="space-y-1.5"><Label htmlFor="adm-remarks">Official Remarks</Label><Textarea id="adm-remarks" rows={3} placeholder="Enter action taken, inspection notes, or resolution summary..." {...register("remarks")} />{errors.remarks && <p className="text-xs text-destructive">{errors.remarks.message}</p>}</div>
                <Button type="submit" className="w-full" disabled={saving}>{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}{saving ? "Updating..." : "Save & Notify Citizen"}</Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export function ManageComplaints() {
  const { complaintId } = useParams<{ complaintId?: string }>();
  const { complaints, loading } = useComplaints({ mode: "admin" });
  const [departments, setDepartments] = useState<Department[]>([]);
  const [filters, setFilters] = useState<ComplaintFiltersState>(initialFilters);
  const [slaOverdueOnly, setSlaOverdueOnly] = useState(false);
  const debouncedSearch = useDebounce(filters.search, 250);

  useEffect(() => {
    const unsub = subscribeDepartments(setDepartments);
    return () => unsub();
  }, []);

  const overdueCount = useMemo(
    () =>
      complaints.filter(
        (c) =>
          getSlaInfo({
            priority: c.priority,
            status: c.status,
            createdAt: c.createdAt,
            resolvedAt: c.resolvedAt,
          }).breached
      ).length,
    [complaints]
  );

  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return complaints.filter((c) => {
      if (
        slaOverdueOnly &&
        !getSlaInfo({
          priority: c.priority,
          status: c.status,
          createdAt: c.createdAt,
          resolvedAt: c.resolvedAt,
        }).breached
      ) {
        return false;
      }
      if (filters.status !== "All" && c.status !== filters.status) return false;
      if (filters.category !== "All" && c.category !== filters.category) return false;
      if (filters.priority !== "All" && c.priority !== filters.priority) return false;
      if (filters.departmentId !== "All" && c.departmentId !== filters.departmentId) return false;
      if (q && !c.complaintId.toLowerCase().includes(q) && !c.title.toLowerCase().includes(q) && !c.location.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [complaints, debouncedSearch, filters, slaOverdueOnly]);

  if (complaintId) return <AdminComplaintDetailView complaintId={complaintId} departments={departments} />;
  if (loading) return <Loader label="Loading complaints registry..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="text-2xl font-bold text-slate-900">Manage All Complaints</h2><p className="text-sm text-muted-foreground">Filter, inspect, assign departments, and update complaint resolution workflows</p></div>
        <Button
          type="button"
          size="sm"
          variant={slaOverdueOnly ? "destructive" : "outline"}
          onClick={() => setSlaOverdueOnly((v) => !v)}
        >
          <ClockAlert className="h-4 w-4" />
          {slaOverdueOnly ? `Showing SLA Overdue (${overdueCount})` : `SLA Overdue (${overdueCount})`}
        </Button>
      </div>
      <ComplaintFilters filters={filters} onChange={setFilters} onReset={() => { setSlaOverdueOnly(false); setFilters(initialFilters); }} departments={departments} showDepartmentFilter />
      <ComplaintTable complaints={filtered} departments={departments} baseDetailPath="/admin/complaints" />
    </div>
  );
}
