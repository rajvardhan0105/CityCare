import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Clock, MapPin } from "lucide-react";
import { Loader } from "@/components/common/Loader";
import { CityIssueMap } from "@/components/complaints/CityIssueMap";
import { ComplaintFilters } from "@/components/complaints/ComplaintFilters";
import { StatCard } from "@/components/dashboard/StatCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useComplaints } from "@/hooks/useComplaints";
import { useDebounce } from "@/hooks/useDebounce";
import { computeAnalyticsFromComplaints } from "@/services/analyticsService";
import { subscribeDepartments } from "@/services/departmentService";
import type { ComplaintFiltersState } from "@/types/complaint.types";
import type { Department } from "@/types/department.types";

const initialFilters: ComplaintFiltersState = { search: "", status: "All", category: "All", priority: "All", departmentId: "All" };

export function IssueMap() {
  const { complaints, loading } = useComplaints({ mode: "admin" });
  const [departments, setDepartments] = useState<Department[]>([]);
  const [filters, setFilters] = useState<ComplaintFiltersState>(initialFilters);
  const [urgentOnly, setUrgentOnly] = useState(false);
  const debouncedSearch = useDebounce(filters.search, 250);

  useEffect(() => {
    const unsub = subscribeDepartments(setDepartments);
    return () => unsub();
  }, []);

  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return complaints.filter((c) => {
      if (urgentOnly && ((c.priority !== "Critical" && c.priority !== "High") || c.status === "Resolved" || c.status === "Rejected")) return false;
      if (filters.status !== "All" && c.status !== filters.status) return false;
      if (filters.category !== "All" && c.category !== filters.category) return false;
      if (filters.priority !== "All" && c.priority !== filters.priority) return false;
      if (filters.departmentId !== "All" && c.departmentId !== filters.departmentId) return false;
      if (q && !c.complaintId.toLowerCase().includes(q) && !c.title.toLowerCase().includes(q) && !c.location.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [complaints, debouncedSearch, filters, urgentOnly]);

  const summary = useMemo(() => computeAnalyticsFromComplaints(filtered, departments), [filtered, departments]);
  const urgentCount = useMemo(
    () => filtered.filter((c) => (c.priority === "Critical" || c.priority === "High") && c.status !== "Resolved" && c.status !== "Rejected").length,
    [filtered]
  );

  if (loading) return <Loader label="Loading live citywide issue map..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Live Citywide Issue Map</h2>
          <p className="text-sm text-muted-foreground">Visualize spatial hotspots color-coded by priority or workflow status in real time</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" size="sm" variant={urgentOnly ? "default" : "outline"} onClick={() => setUrgentOnly((v) => !v)}>
            <AlertTriangle className="h-3.5 w-3.5" />{urgentOnly ? "Showing Urgent Open" : "Spotlight Urgent Open"}
          </Button>
          {(urgentOnly || filters.status !== "All" || filters.priority !== "All" || filters.category !== "All" || filters.departmentId !== "All" || filters.search) && (
            <Button type="button" size="sm" variant="ghost" onClick={() => { setUrgentOnly(false); setFilters(initialFilters); }}>Clear All Filters</Button>
          )}
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Mapped Issues" value={filtered.length} icon={MapPin} />
        <StatCard title="Urgent Open" value={urgentCount} subtitle="Critical & High priority" icon={AlertTriangle} accentClass="bg-rose-100 text-rose-700" />
        <StatCard title="Active Queue" value={summary.pending + summary.inProgress} icon={Clock} accentClass="bg-amber-100 text-amber-700" />
        <StatCard title="Resolved" value={summary.resolved} icon={CheckCircle2} accentClass="bg-emerald-100 text-emerald-700" />
      </div>
      <ComplaintFilters filters={filters} onChange={setFilters} onReset={() => setFilters(initialFilters)} departments={departments} showDepartmentFilter />
      <CityIssueMap complaints={filtered} baseDetailPath="/admin/complaints" heightClass="h-[540px]" title="Geospatial Complaint Pins" />
      <Card>
        <CardHeader><CardTitle>Top Hotspot Locations (Filtered View)</CardTitle></CardHeader>
        <CardContent>
          {summary.byLocation.length === 0 ? (
            <p className="text-sm text-muted-foreground">No location hotspots to show.</p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {summary.byLocation.map((loc) => (
                <button key={loc.name} type="button" onClick={() => setFilters({ ...filters, search: loc.name })} className="flex items-center justify-between rounded-lg border bg-slate-50 px-3.5 py-2.5 text-left text-sm transition-colors hover:border-primary hover:bg-sky-50">
                  <span className="truncate font-medium text-slate-800">{loc.name}</span>
                  <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">{loc.count}</span>
                </button>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
