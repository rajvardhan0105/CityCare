import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Clock, Download, FolderKanban, Gauge, ShieldAlert } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Loader } from "@/components/common/Loader";
import { AnalyticsChart } from "@/components/dashboard/AnalyticsChart";
import { ComplaintChart } from "@/components/dashboard/ComplaintChart";
import { StatCard } from "@/components/dashboard/StatCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useComplaints } from "@/hooks/useComplaints";
import { computeAnalyticsFromComplaints } from "@/services/analyticsService";
import { subscribeDepartments } from "@/services/departmentService";
import type { Department } from "@/types/department.types";
import { COMPLAINT_PRIORITIES } from "@/utils/constants";
import { downloadCsvFile, getSlaInfo } from "@/utils/helpers";

export function Analytics() {
  const { complaints, loading } = useComplaints({ mode: "admin" });
  const [departments, setDepartments] = useState<Department[]>([]);

  useEffect(() => {
    const unsub = subscribeDepartments(setDepartments);
    return () => unsub();
  }, []);

  const summary = useMemo(() => computeAnalyticsFromComplaints(complaints, departments), [complaints, departments]);
  const statusBreakdown = useMemo(
    () => [
      { name: "Pending", value: summary.pending },
      { name: "In Progress", value: summary.inProgress },
      { name: "Resolved", value: summary.resolved },
      { name: "Rejected", value: summary.rejected },
    ],
    [summary]
  );

  const slaStats = useMemo(() => {
    const overdue = complaints.filter(
      (c) =>
        getSlaInfo({
          priority: c.priority,
          status: c.status,
          createdAt: c.createdAt,
          resolvedAt: c.resolvedAt,
        }).breached
    ).length;
    const compliancePct = complaints.length > 0 ? Math.round(((complaints.length - overdue) / complaints.length) * 1000) / 10 : 100;
    const byPriority = COMPLAINT_PRIORITIES.map((p) => ({
      name: p,
      count: complaints.filter((c) => c.priority === p).length,
    }));
    return { overdue, compliancePct, byPriority };
  }, [complaints]);

  const exportCsv = () => {
    downloadCsvFile(
      `citycare-analytics-${new Date().toISOString().slice(0, 10)}.csv`,
      ["ComplaintID", "Title", "Category", "Priority", "Status", "Location", "CreatedAt", "ResolvedAt"],
      complaints.map((c) => [
        c.complaintId,
        c.title,
        c.category,
        c.priority,
        c.status,
        c.location,
        c.createdAt?.toISOString() ?? "",
        c.resolvedAt?.toISOString() ?? "",
      ])
    );
  };

  if (loading) return <Loader label="Computing live Firestore analytics..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><h2 className="text-2xl font-bold text-slate-900">Analytics & Reports</h2><p className="text-sm text-muted-foreground">Real-time statistics computed directly from live Cloud Firestore documents</p></div>
        <Button variant="outline" onClick={exportCsv} disabled={complaints.length === 0}><Download className="h-4 w-4" />Export CSV Report</Button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard title="Total Complaints" value={summary.total} icon={FolderKanban} />
        <StatCard title="Resolution Rate" value={`${summary.resolutionRate}%`} icon={CheckCircle2} accentClass="bg-emerald-100 text-emerald-700" />
        <StatCard title="Avg Resolution Time" value={`${summary.averageResolutionHours} hrs`} icon={Clock} accentClass="bg-sky-100 text-sky-700" />
        <StatCard title="Active Workload" value={summary.pending + summary.inProgress} icon={Gauge} accentClass="bg-amber-100 text-amber-700" />
        <StatCard title="SLA Compliance" value={`${slaStats.compliancePct}%`} subtitle={`${slaStats.overdue} overdue`} icon={ShieldAlert} accentClass="bg-rose-100 text-rose-700" />
      </div>
      <AnalyticsChart monthlyTrend={summary.monthlyTrend} statusBreakdown={statusBreakdown} />
      <div className="grid gap-6 lg:grid-cols-3">
        <ComplaintChart title="Complaints by Category" data={summary.byCategory} />
        <ComplaintChart title="Top Hotspot Locations" data={summary.byLocation} />
        <ComplaintChart title="Complaints by Priority Severity" data={slaStats.byPriority} />
      </div>
      <Card>
        <CardHeader><CardTitle>Department Workload & Resolution Performance</CardTitle></CardHeader>
        <CardContent>
          {summary.byDepartment.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">No department assignment data available yet.</p>
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={summary.byDepartment}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" /><XAxis dataKey="name" tick={{ fontSize: 12 }} /><YAxis allowDecimals={false} /><Tooltip />
                  <Bar dataKey="count" name="Assigned" fill="#0284c7" radius={[4, 4, 0, 0]} /><Bar dataKey="resolved" name="Resolved" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
