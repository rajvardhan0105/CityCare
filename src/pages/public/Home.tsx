import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, BellRing, Building2, CheckCircle2, Cloud, MapPin, ShieldCheck, TrendingUp, UserCheck } from "lucide-react";
import { toast } from "sonner";
import { Footer } from "@/components/common/Footer";
import { Navbar } from "@/components/common/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { isLocalDemoMode } from "@/config/app.config";
import { computeAnalyticsFromComplaints } from "@/services/analyticsService";
import { demoQuickLogin } from "@/services/authService";
import { subscribeAllComplaints } from "@/services/complaintService";
import type { Complaint } from "@/types/complaint.types";
import type { UserRole } from "@/types/user.types";
import { COMPLAINT_CATEGORIES } from "@/utils/constants";
import { assetUrl } from "@/utils/helpers";

const features = [
  { icon: MapPin, title: "Geotagged Issue Reporting", description: "Pinpoint exact problem coordinates via interactive Leaflet & OpenStreetMap maps and attach up to 5 field photos." },
  { icon: Cloud, title: "Serverless Firebase Cloud", description: "Backed by Cloud Firestore real-time synchronization, Cloud Storage, and Cloud Functions for zero-downtime scaling." },
  { icon: BellRing, title: "Real-Time Status Alerts", description: "Every assignment, inspection, and resolution pushes live notifications and records an immutable audit trail." },
  { icon: ShieldCheck, title: "Role-Verified Security", description: "Firebase Auth custom claims and strict Firestore & Storage Security Rules protect citizen and municipal data." },
  { icon: Building2, title: "Department Dispatch", description: "Administrators route verified complaints directly to municipal departments and field engineers." },
  { icon: TrendingUp, title: "Live Civic Analytics & Maps", description: "Track resolution rates, category hotspots, color-coded city maps, and average turnaround times." },
];

export function Home() {
  const navigate = useNavigate();
  const localMode = isLocalDemoMode();
  const [complaints, setComplaints] = useState<Complaint[]>([]);

  useEffect(() => {
    if (!localMode) return;
    return subscribeAllComplaints(setComplaints);
  }, [localMode]);

  const pulse = useMemo(() => computeAnalyticsFromComplaints(complaints), [complaints]);

  const handleInstantLaunch = async (targetRole: UserRole) => {
    const { role, profile } = await demoQuickLogin(targetRole);
    toast.success(`Launched Instant Demo as ${profile.name} (${role}).`);
    navigate(role === "admin" ? "/admin/dashboard" : "/citizen/dashboard");
  };

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />
      <main className="flex-1">
        <section className="relative overflow-hidden border-b bg-gradient-to-br from-sky-50 via-white to-teal-50 py-16 sm:py-24">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
            <div className="space-y-6">
              <span className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-100/70 px-3.5 py-1 text-xs font-semibold text-sky-800">
                <CheckCircle2 className="h-3.5 w-3.5" />Cloud-Powered Smart Governance
              </span>
              <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">Report Civic Issues. Track Real-Time Resolution.</h1>
              <p className="max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                CityCare connects citizens directly with municipal authorities through a cloud-native Firebase platform. Submit geotagged infrastructure reports, follow every status milestone, and explore live issue maps.
              </p>
              <div className="flex flex-wrap gap-3">
                {localMode ? (
                  <>
                    <Button size="lg" onClick={() => void handleInstantLaunch("citizen")}>
                      <UserCheck className="h-4 w-4" />Launch Citizen Demo<ArrowRight className="h-4 w-4" />
                    </Button>
                    <Button size="lg" variant="secondary" onClick={() => void handleInstantLaunch("admin")}>
                      <ShieldCheck className="h-4 w-4" />Launch Admin Demo
                    </Button>
                    <Link to="/explore"><Button variant="outline" size="lg"><MapPin className="h-4 w-4" />Explore Live Map</Button></Link>
                  </>
                ) : (
                  <>
                    <Link to="/login"><Button size="lg">Try Live Demo Portal<ArrowRight className="h-4 w-4" /></Button></Link>
                    <Link to="/register"><Button variant="outline" size="lg">Create Citizen Account</Button></Link>
                  </>
                )}
              </div>
              {localMode && pulse.total > 0 && (
                <div className="grid grid-cols-3 gap-3 rounded-xl border border-sky-200/80 bg-white/80 p-3.5 text-center shadow-sm">
                  <div>
                    <p className="text-lg font-extrabold text-slate-900">{pulse.total}</p>
                    <p className="text-[11px] font-medium text-muted-foreground">Live City Issues</p>
                  </div>
                  <div className="border-x border-slate-200">
                    <p className="text-lg font-extrabold text-emerald-700">{pulse.resolutionRate}%</p>
                    <p className="text-[11px] font-medium text-muted-foreground">Resolution Rate</p>
                  </div>
                  <div>
                    <p className="text-lg font-extrabold text-sky-700">{pulse.averageResolutionHours}h</p>
                    <p className="text-[11px] font-medium text-muted-foreground">Avg Turnaround</p>
                  </div>
                </div>
              )}
            </div>
            <div className="flex justify-center"><img src={assetUrl("images/hero-city.svg")} alt="Smart City Infrastructure Illustration" className="w-full max-w-lg rounded-2xl shadow-lg" /></div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">Built for Transparent Cloud Governance</h2>
            <p className="mt-2 text-sm text-muted-foreground sm:text-base">End-to-end serverless architecture connecting citizens, field teams, and city administrators.</p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feat) => {
              const Icon = feat.icon;
              return (
                <Card key={feat.title} className="transition-shadow hover:shadow-md">
                  <CardHeader className="space-y-3"><div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-sky-100 text-sky-700"><Icon className="h-5 w-5" /></div><CardTitle>{feat.title}</CardTitle></CardHeader>
                  <CardContent><p className="text-sm text-muted-foreground">{feat.description}</p></CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        <section className="border-t bg-slate-50 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8 text-center">
              <h2 className="text-2xl font-bold text-slate-900">Supported Civic Issue Categories</h2>
              <p className="mt-1 text-sm text-muted-foreground">Structured classification routes issues swiftly to the right municipal team.</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
              {COMPLAINT_CATEGORIES.map((category) => (
                <div key={category} className="flex items-center gap-2.5 rounded-xl border bg-white px-4 py-3.5 text-sm font-medium text-slate-800 shadow-sm">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-primary" /><span>{category}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
