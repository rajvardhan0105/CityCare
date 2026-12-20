import { useEffect, useState, type FormEvent } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { Lock, Search } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { Footer } from "@/components/common/Footer";
import { Navbar } from "@/components/common/Navbar";
import { ComplaintDetails } from "@/components/complaints/ComplaintDetails";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { isLocalDemoMode } from "@/config/app.config";
import { subscribeComplaintById, subscribeStatusHistory } from "@/services/complaintService";
import { subscribeDepartments } from "@/services/departmentService";
import type { Complaint, StatusHistoryEntry } from "@/types/complaint.types";
import type { Department } from "@/types/department.types";

const SAMPLE_IDS = ["CC-2026-0001", "CC-2026-0002", "CC-2026-0003", "CC-2026-0004"];

export function PublicTrack() {
  const localMode = isLocalDemoMode();
  const { complaintId: routeId } = useParams<{ complaintId?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const urlId = routeId || searchParams.get("id") || (localMode ? "CC-2026-0001" : "");
  const [queryInput, setQueryInput] = useState(urlId);
  const [activeId, setActiveId] = useState(urlId);
  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [history, setHistory] = useState<StatusHistoryEntry[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);

  useEffect(() => {
    const paramId = routeId || searchParams.get("id");
    if (paramId) {
      setQueryInput(paramId);
      setActiveId(paramId);
    }
  }, [routeId, searchParams]);

  useEffect(() => {
    if (!localMode) return;
    return subscribeDepartments(setDepartments);
  }, [localMode]);

  useEffect(() => {
    if (!localMode || !activeId.trim()) {
      setComplaint(null);
      setHistory([]);
      return;
    }
    const cleanId = activeId.trim().toUpperCase();
    const unsubDoc = subscribeComplaintById(cleanId, setComplaint);
    const unsubHist = subscribeStatusHistory(cleanId, setHistory);
    return () => {
      unsubDoc();
      unsubHist();
    };
  }, [activeId, localMode]);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const nextId = queryInput.trim().toUpperCase();
    if (!nextId) return;
    setActiveId(nextId);
    setSearchParams({ id: nextId });
  };

  const matchedDept = departments.find((d) => d.departmentId === complaint?.departmentId);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <main className="mx-auto w-full max-w-5xl flex-1 space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Public Complaint Status Tracker</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Verify live resolution milestones, assigned municipal teams, SLA windows, and field inspection remarks.
          </p>
        </div>

        {!localMode ? (
          <Card className="border-sky-200 bg-white">
            <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
              <div className="rounded-full bg-sky-100 p-3 text-sky-700"><Lock className="h-6 w-6" /></div>
              <div className="max-w-lg space-y-1.5">
                <h2 className="text-lg font-semibold text-slate-900">Sign In Required for Live Cloud Tracking</h2>
                <p className="text-sm text-muted-foreground">
                  In Firebase Cloud mode, only authenticated complaint owners and municipal admins can read complaint audit records.
                </p>
              </div>
              <Link to="/login"><Button>Sign In to Track Your Complaint</Button></Link>
            </CardContent>
          </Card>
        ) : (
          <>
            <form onSubmit={handleSearch} className="flex flex-wrap gap-3 rounded-xl border bg-white p-4 shadow-sm">
              <div className="relative min-w-[240px] flex-1">
                <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  value={queryInput}
                  onChange={(e) => setQueryInput(e.target.value)}
                  placeholder="Enter Complaint ID (e.g., CC-2026-0001)"
                  className="pl-9 font-mono"
                />
              </div>
              <Button type="submit">Track Status</Button>
            </form>

            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span>Quick inspect sample reports:</span>
              {SAMPLE_IDS.map((sampleId) => (
                <button
                  key={sampleId}
                  type="button"
                  onClick={() => {
                    setQueryInput(sampleId);
                    setActiveId(sampleId);
                    setSearchParams({ id: sampleId });
                  }}
                  className={`rounded-full border px-3 py-1 font-mono font-semibold transition-colors ${
                    activeId === sampleId ? "border-primary bg-primary text-white" : "bg-white text-primary hover:bg-sky-50"
                  }`}
                >
                  {sampleId}
                </button>
              ))}
            </div>

            {complaint ? (
              <ComplaintDetails complaint={complaint} history={history} department={matchedDept} />
            ) : (
              <EmptyState
                title={`No civic issue found for "${activeId}"`}
                description="Check the Complaint ID format (e.g., CC-2026-0001) or browse the live Public Issue Map."
                action={<Link to="/explore"><Button variant="outline">Browse Public Issue Map</Button></Link>}
              />
            )}
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
