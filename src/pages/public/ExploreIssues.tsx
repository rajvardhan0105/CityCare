import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, Clock, Flame, Lock, MapPin, ShieldCheck, ThumbsUp } from "lucide-react";
import { toast } from "sonner";
import { Footer } from "@/components/common/Footer";
import { Navbar } from "@/components/common/Navbar";
import { CityIssueMap } from "@/components/complaints/CityIssueMap";
import { ComplaintFilters } from "@/components/complaints/ComplaintFilters";
import { PriorityBadge, StatusBadge } from "@/components/complaints/StatusBadge";
import { StatCard } from "@/components/dashboard/StatCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { isLocalDemoMode } from "@/config/app.config";
import { useAuth } from "@/hooks/useAuth";
import { useDebounce } from "@/hooks/useDebounce";
import { computeAnalyticsFromComplaints } from "@/services/analyticsService";
import { subscribeAllComplaints, toggleComplaintUpvote } from "@/services/complaintService";
import type { Complaint, ComplaintFiltersState } from "@/types/complaint.types";
import { formatShortDate } from "@/utils/formatDate";
import { assetUrl } from "@/utils/helpers";

const initialFilters: ComplaintFiltersState = {
  search: "",
  status: "All",
  category: "All",
  priority: "All",
  departmentId: "All",
};

export function ExploreIssues() {
  const localMode = isLocalDemoMode();
  const { firebaseUser } = useAuth();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [filters, setFilters] = useState<ComplaintFiltersState>(initialFilters);
  const debouncedSearch = useDebounce(filters.search, 250);

  useEffect(() => {
    if (!localMode) return;
    return subscribeAllComplaints(setComplaints);
  }, [localMode]);

  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return complaints.filter((c) => {
      if (filters.status !== "All" && c.status !== filters.status) return false;
      if (filters.category !== "All" && c.category !== filters.category) return false;
      if (filters.priority !== "All" && c.priority !== filters.priority) return false;
      if (q && !c.complaintId.toLowerCase().includes(q) && !c.title.toLowerCase().includes(q) && !c.location.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [complaints, debouncedSearch, filters]);

  const summary = useMemo(() => computeAnalyticsFromComplaints(filtered), [filtered]);
  const voterId = firebaseUser?.uid ?? "public-guest";

  const handlePublicUpvote = async (complaint: Complaint) => {
    await toggleComplaintUpvote(complaint.complaintId, voterId);
    const hadVoted = complaint.upvotedBy?.includes(voterId);
    toast.success(hadVoted ? `Removed support for ${complaint.complaintId}.` : `Upvoted ${complaint.complaintId}!`);
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-100/80 px-3 py-0.5 text-xs font-semibold text-sky-800">
              <MapPin className="h-3.5 w-3.5" />Public Civic Transparency Board
            </span>
            <h1 className="mt-2 text-3xl font-bold text-slate-900">Live Citywide Issue Explorer</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Inspect geotagged municipal issues, track live resolution progress, and upvote neighborhood priorities.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/track"><Button variant="outline">Track by Complaint ID</Button></Link>
            <Link to="/login"><Button><ShieldCheck className="h-4 w-4" />Report or Manage Issues</Button></Link>
          </div>
        </div>

        {!localMode ? (
          <Card className="border-sky-200 bg-white">
            <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
              <div className="rounded-full bg-sky-100 p-3 text-sky-700"><Lock className="h-6 w-6" /></div>
              <div className="max-w-lg space-y-1.5">
                <h2 className="text-lg font-semibold text-slate-900">Authenticated Firebase Cloud Mode Active</h2>
                <p className="text-sm text-muted-foreground">
                  Firestore Security Rules protect live citizen complaint feeds. Sign in to view your submitted reports or open the Municipal Admin Map.
                </p>
              </div>
              <Link to="/login"><Button>Sign In to CityCare</Button></Link>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard title="Public Issues Shown" value={summary.total} icon={MapPin} />
              <StatCard title="Active Queue" value={summary.pending + summary.inProgress} icon={Clock} accentClass="bg-amber-100 text-amber-700" />
              <StatCard title="Resolved" value={summary.resolved} subtitle={`${summary.resolutionRate}% resolution rate`} icon={CheckCircle2} accentClass="bg-emerald-100 text-emerald-700" />
              <StatCard title="Avg Turnaround" value={`${summary.averageResolutionHours} hrs`} icon={Flame} accentClass="bg-sky-100 text-sky-700" />
            </div>

            <ComplaintFilters filters={filters} onChange={setFilters} onReset={() => setFilters(initialFilters)} />

            <CityIssueMap
              complaints={filtered}
              baseDetailPath="/track"
              heightClass="h-[460px]"
              title="Public Geospatial Issue Feed"
            />

            <Card>
              <CardHeader><CardTitle>Community Issue Feed ({filtered.length})</CardTitle></CardHeader>
              <CardContent>
                {filtered.length === 0 ? (
                  <p className="py-8 text-center text-sm text-muted-foreground">No civic issues match the active filters.</p>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2">
                    {filtered.map((item) => {
                      const voted = Boolean(item.upvotedBy?.includes(voterId));
                      return (
                        <div key={item.complaintId} className="flex flex-col justify-between gap-3 rounded-xl border bg-white p-4 shadow-sm">
                          <div className="space-y-2.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-mono text-xs font-bold text-primary">{item.complaintId}</span>
                              <div className="flex items-center gap-1.5">
                                <PriorityBadge priority={item.priority} />
                                <StatusBadge status={item.status} />
                              </div>
                            </div>
                            <h3 className="font-semibold text-slate-900">{item.title}</h3>
                            <p className="line-clamp-2 text-xs text-slate-600">{item.description}</p>
                            {item.imageUrls[0] && (
                              <img src={assetUrl(item.imageUrls[0])} alt={item.title} className="h-32 w-full rounded-lg border object-cover" />
                            )}
                            <p className="text-xs text-muted-foreground">{item.category} • {item.location} • {formatShortDate(item.createdAt)}</p>
                          </div>
                          <div className="flex items-center justify-between border-t pt-3">
                            <Button type="button" size="sm" variant={voted ? "default" : "outline"} onClick={() => void handlePublicUpvote(item)}>
                              <ThumbsUp className="h-3.5 w-3.5" />Support ({item.upvotes ?? 0})
                            </Button>
                            <Link to={`/track?id=${encodeURIComponent(item.complaintId)}`} className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
                              Inspect Timeline <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
