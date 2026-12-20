import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, Clock, FolderKanban, Gauge, Wrench, XCircle } from "lucide-react";
import { DashboardSkeleton } from "@/components/common/Loader";
import { CityIssueMap } from "@/components/complaints/CityIssueMap";
import { AnalyticsChart } from "@/components/dashboard/AnalyticsChart";
import { ComplaintChart } from "@/components/dashboard/ComplaintChart";
import { RecentComplaints } from "@/components/dashboard/RecentComplaints";
import { StatCard } from "@/components/dashboard/StatCard";
import { useComplaints } from "@/hooks/useComplaints";
import { computeAnalyticsFromComplaints } from "@/services/analyticsService";
import { subscribeDepartments } from "@/services/departmentService";
import type { Department } from "@/types/department.types";

export function AdminDashboard() {
  const { complaints, loading, error } = useComplaints({ mode: "admin" });
  const [departments, setDepartments] = useState<Department[]>([]);

  useEffect(() => {
    const unsub = subscribeDepartments(setDepartments);
    return () => unsub();
  }, []);

  const stats = useMemo(() => computeAnalyticsFromComplaints(complaints, departments), [complaints, departments]);
  const statusBreakdown = useMemo(
    () => [
      { name: "Pending", value: stats.pending },
      { name: "In Progress", value: stats.inProgress },
      { name: "Resolved", value: stats.resolved },
      { name: "Rejected", value: stats.rejected },
    ],
    [stats]
  );

  if (loading) return <DashboardSkeleton />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Municipal Command Overview</h2>
        <p className="text-sm text-muted-foreground">Live Firestore metrics across all citizen complaints and city departments</p>
      </div>
      {error && <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">Failed to sync admin feed: {error}</div>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard title="Total" value={stats.total} icon={FolderKanban} />
        <StatCard title="Pending" value={stats.pending} icon={Clock} accentClass="bg-amber-100 text-amber-700" />
        <StatCard title="In Progress" value={stats.inProgress} icon={Wrench} accentClass="bg-violet-100 text-violet-700" />
        <StatCard title="Resolved" value={stats.resolved} icon={CheckCircle2} accentClass="bg-emerald-100 text-emerald-700" />
        <StatCard title="Rejected" value={stats.rejected} icon={XCircle} accentClass="bg-rose-100 text-rose-700" />
        <StatCard title="Resolution" value={`${stats.resolutionRate}%`} subtitle={`Avg ${stats.averageResolutionHours}h`} icon={Gauge} accentClass="bg-teal-100 text-teal-700" />
      </div>
      <AnalyticsChart monthlyTrend={stats.monthlyTrend} statusBreakdown={statusBreakdown} />
      <div className="grid gap-6 lg:grid-cols-2">
        <ComplaintChart title="Complaints by Category" data={stats.byCategory} />
        <RecentComplaints complaints={complaints} baseDetailPath="/admin/complaints" viewAllHref="/admin/complaints" />
      </div>
      <CityIssueMap
        complaints={complaints}
        baseDetailPath="/admin/complaints"
        heightClass="h-[380px]"
        title="Citywide Issue Hotspot Map"
        headerAction={<Link to="/admin/map" className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">Open Full Map <ArrowRight className="h-3.5 w-3.5" /></Link>}
      />
    </div>
  );
}
