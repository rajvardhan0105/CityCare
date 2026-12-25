import { useEffect, useState } from "react";
import { Building2, Calendar, Check, CheckCircle2, Clock, Copy, MapPin, Printer, Tag, ThumbsUp, UserCheck, X, XCircle } from "lucide-react";
import { toast } from "sonner";
import { LocationPickerMap } from "@/components/complaints/LocationPickerMap";
import { PriorityBadge, StatusBadge } from "@/components/complaints/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { isLocalDemoMode } from "@/config/app.config";
import { useAuth } from "@/hooks/useAuth";
import { toggleComplaintUpvote } from "@/services/complaintService";
import type { Complaint, ComplaintStatus, StatusHistoryEntry } from "@/types/complaint.types";
import type { Department } from "@/types/department.types";
import { formatDateTime } from "@/utils/formatDate";
import { assetUrl, cn, getSlaInfo } from "@/utils/helpers";

const RESOLUTION_STAGES: ComplaintStatus[] = [
  "Submitted",
  "Under Review",
  "Assigned",
  "In Progress",
  "Resolved",
];

function ResolutionStepper({ status }: { status: ComplaintStatus }) {
  if (status === "Rejected") {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-rose-200 bg-rose-50/70 px-4 py-3 text-sm text-rose-800">
        <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
        <div>
          <p className="font-semibold">Complaint Closed / Rejected</p>
          <p className="text-xs text-rose-700">See official municipal remarks in the audit trail below.</p>
        </div>
      </div>
    );
  }

  const activeIdx = Math.max(0, RESOLUTION_STAGES.indexOf(status));

  return (
    <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
      <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
        Civic Resolution Progress
      </p>
      <div className="grid grid-cols-5 gap-2">
        {RESOLUTION_STAGES.map((stage, idx) => {
          const isCompleted = idx < activeIdx || status === "Resolved";
          const isCurrent = idx === activeIdx && status !== "Resolved";
          return (
            <div key={stage} className="flex flex-col items-center text-center">
              <div
                className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-full border text-xs font-bold transition-all",
                  isCompleted && "border-emerald-600 bg-emerald-600 text-white",
                  isCurrent && "border-sky-600 bg-sky-600 text-white ring-4 ring-sky-100",
                  !isCompleted && !isCurrent && "border-slate-300 bg-white text-slate-400"
                )}
              >
                {isCompleted ? <Check className="h-3.5 w-3.5" /> : idx + 1}
              </div>
              <span
                className={cn(
                  "mt-1.5 text-[11px] leading-tight",
                  isCompleted || isCurrent ? "font-semibold text-slate-900" : "text-slate-400"
                )}
              >
                {stage}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ComplaintDetails({ complaint, history, department }: { complaint: Complaint; history: StatusHistoryEntry[]; department?: Department | null }) {
  const { firebaseUser } = useAuth();
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const assignedStaff = department?.assignedStaff.find((s) => s.staffId === complaint.assignedStaffId);
  const sla = getSlaInfo({
    priority: complaint.priority,
    status: complaint.status,
    createdAt: complaint.createdAt,
    resolvedAt: complaint.resolvedAt,
  });
  const hasUpvoted = Boolean(firebaseUser?.uid && complaint.upvotedBy?.includes(firebaseUser.uid));

  useEffect(() => {
    if (!lightboxUrl) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxUrl(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxUrl]);

  const handleCopyId = async () => {
    try {
      await navigator.clipboard.writeText(complaint.complaintId);
      toast.success(`Copied ${complaint.complaintId} to clipboard.`);
    } catch {
      toast.info(`Reference ID: ${complaint.complaintId}`);
    }
  };

  const handleUpvote = async () => {
    if (!firebaseUser) return;
    await toggleComplaintUpvote(complaint.complaintId, firebaseUser.uid);
    toast.success(hasUpvoted ? "Support vote removed." : "Added community priority support.");
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="space-y-3 border-b pb-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-sky-50 px-2.5 py-1 font-mono text-xs font-bold text-primary">{complaint.complaintId}</span>
              <span className={cn("inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium", sla.toneClass)}>
                <Clock className="h-3 w-3" />{sla.label}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <PriorityBadge priority={complaint.priority} />
              <StatusBadge status={complaint.status} />
            </div>
          </div>
          <CardTitle className="text-xl">{complaint.title}</CardTitle>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5"><Tag className="h-3.5 w-3.5" />{complaint.category}</span>
              <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" />{complaint.location}</span>
              <span className="inline-flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5" />Submitted {formatDateTime(complaint.createdAt)}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2 print:hidden">
              {isLocalDemoMode() && (
                <Button type="button" variant={hasUpvoted ? "default" : "outline"} size="sm" onClick={() => void handleUpvote()}>
                  <ThumbsUp className="h-3.5 w-3.5" />Support ({complaint.upvotes ?? 0})
                </Button>
              )}
              <Button type="button" variant="outline" size="sm" onClick={() => void handleCopyId()}>
                <Copy className="h-3.5 w-3.5" />Copy ID
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={() => window.print()}>
                <Printer className="h-3.5 w-3.5" />Print Receipt
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6 pt-6">
          <ResolutionStepper status={complaint.status} />
          <div><h4 className="mb-1.5 text-sm font-semibold text-slate-900">Description</h4><p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700">{complaint.description}</p></div>
          <div className="grid gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-3">
            <div className="space-y-1"><p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground"><Building2 className="h-3.5 w-3.5" /> Assigned Department</p><p className="text-sm font-semibold text-slate-900">{department?.name ?? "Pending Assignment"}</p></div>
            <div className="space-y-1"><p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground"><UserCheck className="h-3.5 w-3.5" /> Assigned Field Staff</p><p className="text-sm font-semibold text-slate-900">{assignedStaff ? assignedStaff.name : "Not assigned yet"}</p></div>
            <div className="space-y-1"><p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground"><CheckCircle2 className="h-3.5 w-3.5" /> Resolution Timestamp</p><p className="text-sm font-semibold text-slate-900">{complaint.resolvedAt ? formatDateTime(complaint.resolvedAt) : "Not resolved yet"}</p></div>
          </div>
          {complaint.imageUrls.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-slate-900">Uploaded Evidence ({complaint.imageUrls.length})</h4>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
                {complaint.imageUrls.map((url, idx) => {
                  const resolvedUrl = assetUrl(url);
                  return (
                    <button
                      key={`${url.slice(0, 32)}-${idx}`}
                      type="button"
                      onClick={() => setLightboxUrl(resolvedUrl)}
                      className="overflow-hidden rounded-lg border text-left transition-transform hover:scale-[1.01]"
                    >
                      <img src={resolvedUrl} alt={`Complaint evidence ${idx + 1}`} className="h-44 w-full object-cover" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          <div className="space-y-2">
            <h4 className="text-sm font-semibold text-slate-900">Geolocation Coordinates ({complaint.latitude.toFixed(5)}, {complaint.longitude.toFixed(5)})</h4>
            <LocationPickerMap latitude={complaint.latitude} longitude={complaint.longitude} interactive={false} heightClass="h-64" />
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Status Audit Trail</CardTitle></CardHeader>
        <CardContent>
          {history.length === 0 ? (
            <p className="text-sm text-muted-foreground">No status transitions recorded yet.</p>
          ) : (
            <ol className="relative space-y-5 border-l-2 border-slate-200 pl-5">
              {history.map((item) => (
                <li key={item.historyId} className="relative">
                  <span className="absolute -left-[27px] top-1 h-3 w-3 rounded-full border-2 border-white bg-primary" />
                  <div className="flex flex-wrap items-center gap-2"><StatusBadge status={item.newStatus} /><span className="text-xs text-muted-foreground">{formatDateTime(item.createdAt)}</span></div>
                  <p className="mt-1 text-sm text-slate-700">{item.remarks}</p>
                </li>
              ))}
            </ol>
          )}
        </CardContent>
      </Card>
      {lightboxUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4"
          onClick={() => setLightboxUrl(null)}
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            onClick={() => setLightboxUrl(null)}
            className="absolute right-4 top-4 rounded-full bg-white/90 p-2 text-slate-900 shadow-lg hover:bg-white"
            aria-label="Close image preview"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={lightboxUrl}
            alt="Full size complaint evidence"
            className="max-h-[85vh] max-w-full rounded-xl object-contain shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
