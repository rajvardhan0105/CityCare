import { useEffect, useState } from "react";
import { RefreshCw, RotateCcw, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { appConfig, isFirebaseConfigured, isLocalDemoMode } from "@/config/app.config";
import { createCallable } from "@/firebase/functions";
import { subscribeServerAnalyticsOverview } from "@/services/analyticsService";
import { localDemoStore } from "@/services/localDemoStore";
import { extractFirebaseErrorMessage } from "@/utils/helpers";

const recomputeAnalyticsFn = createCallable<Record<string, never>, { success: boolean }>("recomputeAnalytics");

export function AdminSettings() {
  const [serverStats, setServerStats] = useState<Record<string, unknown> | null>(null);
  const [recomputing, setRecomputing] = useState(false);
  const localMode = isLocalDemoMode();

  useEffect(() => {
    const unsub = subscribeServerAnalyticsOverview(setServerStats);
    return () => unsub();
  }, []);

  const handleRecompute = async () => {
    setRecomputing(true);
    try {
      if (localMode) {
        setServerStats(localDemoStore.getAnalyticsOverview());
        toast.success("Local sandbox analytics overview refreshed.");
      } else {
        await recomputeAnalyticsFn({});
        toast.success("Server analytics overview recalculated successfully.");
      }
    } catch (err) {
      toast.error(extractFirebaseErrorMessage(err, "Unable to invoke Cloud Function."));
    } finally {
      setRecomputing(false);
    }
  };

  const handleResetDemo = () => {
    localDemoStore.resetDemoData();
    setServerStats(localDemoStore.getAnalyticsOverview());
    toast.success("Sample civic complaints, departments, and notifications restored.");
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">System & Cloud Settings</h2>
          <p className="text-sm text-muted-foreground">Inspect Firebase Cloud integration status, local sandbox state, and analytics snapshots</p>
        </div>
        {localMode && (
          <Button variant="outline" size="sm" onClick={handleResetDemo}>
            <RotateCcw className="h-4 w-4" />Reset Sample Data
          </Button>
        )}
      </div>
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-primary" />Runtime Environment & Backend Mode</CardTitle></CardHeader>
        <CardContent className="grid gap-4 text-sm sm:grid-cols-2">
          <div><p className="text-xs text-muted-foreground">Project ID</p><p className="font-mono font-semibold">{appConfig.firebase.projectId || (localMode ? "citycare-local-sandbox" : "Not Configured")}</p></div>
          <div><p className="text-xs text-muted-foreground">Auth Domain</p><p className="font-mono">{appConfig.firebase.authDomain || "Browser LocalStorage Sandbox"}</p></div>
          <div><p className="text-xs text-muted-foreground">Storage Bucket</p><p className="font-mono">{appConfig.firebase.storageBucket || "Browser Media Data URLs"}</p></div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={isFirebaseConfigured() || localMode ? "secondary" : "destructive"}>
              {isFirebaseConfigured() ? "Firebase Env Ready" : "Local Demo Workspace Active"}
            </Badge>
            <Badge variant="outline">
              {appConfig.firebase.useEmulators ? "Emulator Mode" : localMode ? "Browser Persistent Mode" : "Cloud Production Mode"}
            </Badge>
            <Badge variant="outline">{appConfig.firebase.appCheckSiteKey ? "App Check Enabled" : "App Check Optional"}</Badge>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Analytics Aggregate Snapshot</CardTitle>
          <Button variant="outline" size="sm" onClick={() => void handleRecompute()} disabled={recomputing}>
            <RefreshCw className={`h-4 w-4 ${recomputing ? "animate-spin" : ""}`} />{recomputing ? "Recalculating..." : "Sync Aggregates"}
          </Button>
        </CardHeader>
        <CardContent>
          {serverStats ? <pre className="overflow-x-auto rounded-lg bg-slate-900 p-4 text-xs text-slate-100">{JSON.stringify(serverStats, null, 2)}</pre> : <p className="text-sm text-muted-foreground">No aggregate snapshot exists yet. Click "Sync Aggregates" or submit a complaint to generate it.</p>}
        </CardContent>
      </Card>
    </div>
  );
}
