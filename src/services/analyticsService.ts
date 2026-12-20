import { format, startOfMonth, subMonths } from "date-fns";
import { onSnapshot, type Unsubscribe } from "firebase/firestore";
import { isLocalDemoMode } from "@/config/app.config";
import { analyticsOverviewDoc } from "@/firebase/firestore";
import { localDemoStore } from "@/services/localDemoStore";
import type { AnalyticsSummary, Complaint } from "@/types/complaint.types";
import type { Department } from "@/types/department.types";
import { COMPLAINT_CATEGORIES } from "@/utils/constants";

export function computeAnalyticsFromComplaints(complaints: Complaint[], departments: Department[] = []): AnalyticsSummary {
  const total = complaints.length;
  const pending = complaints.filter((c) => c.status === "Submitted" || c.status === "Under Review" || c.status === "Assigned").length;
  const inProgress = complaints.filter((c) => c.status === "In Progress").length;
  const resolvedComplaints = complaints.filter((c) => c.status === "Resolved");
  const resolved = resolvedComplaints.length;
  const rejected = complaints.filter((c) => c.status === "Rejected").length;

  const resolutionRate = total > 0 ? Math.round((resolved / total) * 1000) / 10 : 0;

  let totalResolutionHours = 0;
  let measurableResolutions = 0;
  for (const item of resolvedComplaints) {
    if (item.createdAt && item.resolvedAt) {
      const diffMs = item.resolvedAt.getTime() - item.createdAt.getTime();
      if (diffMs >= 0) {
        totalResolutionHours += diffMs / (1000 * 60 * 60);
        measurableResolutions += 1;
      }
    }
  }
  const averageResolutionHours = measurableResolutions > 0 ? Math.round((totalResolutionHours / measurableResolutions) * 10) / 10 : 0;

  const categoryCounts = new Map<string, number>();
  for (const cat of COMPLAINT_CATEGORIES) categoryCounts.set(cat, 0);
  for (const c of complaints) categoryCounts.set(c.category, (categoryCounts.get(c.category) ?? 0) + 1);
  const byCategory = Array.from(categoryCounts.entries()).map(([name, count]) => ({ name, count }));

  const deptNameById = new Map<string, string>(departments.map((d) => [d.departmentId, d.name]));
  const deptCounts = new Map<string, { count: number; resolved: number }>();
  for (const c of complaints) {
    const label = c.departmentId ? deptNameById.get(c.departmentId) ?? c.departmentId : "Unassigned";
    const entry = deptCounts.get(label) ?? { count: 0, resolved: 0 };
    entry.count += 1;
    if (c.status === "Resolved") entry.resolved += 1;
    deptCounts.set(label, entry);
  }
  const byDepartment = Array.from(deptCounts.entries()).map(([name, stats]) => ({ name, ...stats })).sort((a, b) => b.count - a.count);

  const locationCounts = new Map<string, number>();
  for (const c of complaints) {
    const zone = c.location.split(",")[0]?.trim() || "Unknown Area";
    locationCounts.set(zone, (locationCounts.get(zone) ?? 0) + 1);
  }
  const byLocation = Array.from(locationCounts.entries()).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count).slice(0, 8);

  const now = new Date();
  const months: Array<{ key: string; label: string; submitted: number; resolved: number }> = [];
  for (let i = 5; i >= 0; i -= 1) {
    const monthDate = startOfMonth(subMonths(now, i));
    months.push({ key: format(monthDate, "yyyy-MM"), label: format(monthDate, "MMM yyyy"), submitted: 0, resolved: 0 });
  }
  const monthMap = new Map(months.map((m) => [m.key, m]));

  for (const c of complaints) {
    if (c.createdAt) {
      const bucket = monthMap.get(format(c.createdAt, "yyyy-MM"));
      if (bucket) bucket.submitted += 1;
    }
    if (c.resolvedAt) {
      const bucket = monthMap.get(format(c.resolvedAt, "yyyy-MM"));
      if (bucket) bucket.resolved += 1;
    }
  }

  return {
    total,
    pending,
    inProgress,
    resolved,
    rejected,
    resolutionRate,
    averageResolutionHours,
    byCategory,
    byDepartment,
    byLocation,
    monthlyTrend: months.map(({ label, submitted, resolved: res }) => ({ month: label, submitted, resolved: res })),
  };
}

export function subscribeServerAnalyticsOverview(onData: (raw: Record<string, unknown> | null) => void): Unsubscribe {
  if (isLocalDemoMode()) {
    onData(localDemoStore.getAnalyticsOverview());
    return localDemoStore.subscribeAllComplaints(() => {
      onData(localDemoStore.getAnalyticsOverview());
    });
  }
  return onSnapshot(analyticsOverviewDoc(), (snap) => {
    onData(snap.exists() ? snap.data() : null);
  });
}
