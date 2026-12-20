import { useMemo } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Clock, FilePlus2, FolderKanban, Wrench } from "lucide-react";
import { DashboardSkeleton } from "@/components/common/Loader";
import { CityIssueMap } from "@/components/complaints/CityIssueMap";
import { ComplaintChart } from "@/components/dashboard/ComplaintChart";
import { RecentComplaints } from "@/components/dashboard/RecentComplaints";
import { StatCard } from "@/components/dashboard/StatCard";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useComplaints } from "@/hooks/useComplaints";
import { computeAnalyticsFromComplaints } from "@/services/analyticsService";

export function CitizenDashboard() {
  const { firebaseUser, profile } = useAuth();
  const { complaints, loading, error } = useComplaints({ mode: "citizen", userId: firebaseUser?.uid });
  const stats = useMemo(() => computeAnalyticsFromComplaints(complaints), [complaints]);

  if (loading) return <DashboardSkeleton />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-white p-5">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Hello, {profile?.name || firebaseUser?.displayName || "Citizen"}</h2>
          <p className="text-sm text-muted-foreground">Monitor your civic reports and receive real-time municipal updates.</p>
        </div>
        <Link to="/citizen/add-complaint"><Button><FilePlus2 className="h-4 w-4" />Report New Issue</Button></Link>
      </div>
      {error && <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">Failed to sync complaints: {error}</div>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Reported" value={stats.total} subtitle="All submitted issues" icon={FolderKanban} />
        <StatCard title="Pending Review" value={stats.pending} subtitle="Submitted / Assigned" icon={Clock} accentClass="bg-amber-100 text-amber-700" />
        <StatCard title="In Progress" value={stats.inProgress} subtitle="Field work active" icon={Wrench} accentClass="bg-violet-100 text-violet-700" />
        <StatCard title="Resolved" value={stats.resolved} subtitle={`${stats.resolutionRate}% resolution rate`} icon={CheckCircle2} accentClass="bg-emerald-100 text-emerald-700" />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <RecentComplaints complaints={complaints} baseDetailPath="/citizen/complaints" viewAllHref="/citizen/complaints" />
        <ComplaintChart title="My Complaints by Category" data={stats.byCategory} />
      </div>
      <CityIssueMap complaints={complaints} baseDetailPath="/citizen/complaints" heightClass="h-[360px]" title="My Reported Issue Locations" defaultColorBy="status" />
    </div>
  );
}
