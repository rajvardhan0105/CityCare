import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Download, FilePlus2, LayoutGrid, MapPin, Table as TableIcon } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { Loader } from "@/components/common/Loader";
import { CityIssueMap } from "@/components/complaints/CityIssueMap";
import { ComplaintCard } from "@/components/complaints/ComplaintCard";
import { ComplaintFilters } from "@/components/complaints/ComplaintFilters";
import { ComplaintTable } from "@/components/complaints/ComplaintTable";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useComplaints } from "@/hooks/useComplaints";
import { useDebounce } from "@/hooks/useDebounce";
import type { ComplaintFiltersState } from "@/types/complaint.types";
import { downloadCsvFile } from "@/utils/helpers";

const initialFilters: ComplaintFiltersState = { search: "", status: "All", category: "All", priority: "All", departmentId: "All" };

export function MyComplaints() {
  const { firebaseUser } = useAuth();
  const { complaints, loading } = useComplaints({ mode: "citizen", userId: firebaseUser?.uid });
  const [filters, setFilters] = useState<ComplaintFiltersState>(initialFilters);
  const [viewMode, setViewMode] = useState<"grid" | "table" | "map">("grid");
  const debouncedSearch = useDebounce(filters.search, 250);

  const filtered = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase();
    return complaints.filter((c) => {
      if (filters.status !== "All" && c.status !== filters.status) return false;
      if (filters.category !== "All" && c.category !== filters.category) return false;
      if (filters.priority !== "All" && c.priority !== filters.priority) return false;
      if (query && !c.complaintId.toLowerCase().includes(query) && !c.title.toLowerCase().includes(query) && !c.location.toLowerCase().includes(query)) return false;
      return true;
    });
  }, [complaints, debouncedSearch, filters]);

  const exportMyCsv = () => {
    downloadCsvFile(
      `my-complaints-${new Date().toISOString().slice(0, 10)}.csv`,
      ["ComplaintID", "Title", "Category", "Priority", "Status", "Location", "CreatedAt", "ResolvedAt"],
      filtered.map((c) => [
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

  if (loading) return <Loader label="Loading your submitted complaints..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">My Complaints</h2>
          <p className="text-sm text-muted-foreground">{complaints.length} total reports linked to your account</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant={viewMode === "grid" ? "default" : "outline"} size="sm" onClick={() => setViewMode("grid")}><LayoutGrid className="h-4 w-4" />Cards</Button>
          <Button variant={viewMode === "table" ? "default" : "outline"} size="sm" onClick={() => setViewMode("table")}><TableIcon className="h-4 w-4" />Table</Button>
          <Button variant={viewMode === "map" ? "default" : "outline"} size="sm" onClick={() => setViewMode("map")}><MapPin className="h-4 w-4" />Map</Button>
          <Button variant="outline" size="sm" onClick={exportMyCsv} disabled={filtered.length === 0}><Download className="h-4 w-4" />Export CSV</Button>
          <Link to="/citizen/add-complaint"><Button size="sm"><FilePlus2 className="h-4 w-4" />New Issue</Button></Link>
        </div>
      </div>

      <ComplaintFilters filters={filters} onChange={setFilters} onReset={() => setFilters(initialFilters)} />

      {filtered.length === 0 ? (
        <EmptyState
          title="No complaints found"
          description={complaints.length === 0 ? "You haven't reported any civic issues yet." : "Try adjusting your search or filter criteria."}
          action={<Link to="/citizen/add-complaint"><Button>Report Your First Issue</Button></Link>}
        />
      ) : viewMode === "grid" ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((complaint) => <ComplaintCard key={complaint.complaintId} complaint={complaint} detailsHref={`/citizen/complaints/${complaint.complaintId}`} />)}
        </div>
      ) : viewMode === "table" ? (
        <ComplaintTable complaints={filtered} baseDetailPath="/citizen/complaints" />
      ) : (
        <CityIssueMap complaints={filtered} baseDetailPath="/citizen/complaints" heightClass="h-[500px]" title="My Submitted Issues Map" />
      )}
    </div>
  );
}
