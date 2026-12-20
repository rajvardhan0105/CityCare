import { useMemo, useState } from "react";
import { Loader } from "@/components/common/Loader";
import { ComplaintTable } from "@/components/complaints/ComplaintTable";
import { NotificationList } from "@/components/notifications/NotificationList";
import { Avatar, Tabs } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { useComplaints } from "@/hooks/useComplaints";
import { formatDateTime } from "@/utils/formatDate";

export function ComplaintHistory() {
  const { firebaseUser } = useAuth();
  const { complaints, loading } = useComplaints({ mode: "citizen", userId: firebaseUser?.uid });
  const [tab, setTab] = useState("closed");

  const closedComplaints = useMemo(() => complaints.filter((c) => c.status === "Resolved" || c.status === "Rejected"), [complaints]);
  const activeComplaints = useMemo(() => complaints.filter((c) => c.status !== "Resolved" && c.status !== "Rejected"), [complaints]);

  if (loading) return <Loader label="Loading complaint history..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Complaint History & Alerts</h2>
          <p className="text-sm text-muted-foreground">Archive of resolved issues, active logs, and notification feed</p>
        </div>
        <Tabs activeTab={tab} onChange={setTab} tabs={[{ id: "closed", label: `Resolved / Closed (${closedComplaints.length})` }, { id: "active", label: `Active (${activeComplaints.length})` }, { id: "notifications", label: "Notifications Feed" }]} />
      </div>
      {tab === "closed" && <ComplaintTable complaints={closedComplaints} baseDetailPath="/citizen/complaints" />}
      {tab === "active" && <ComplaintTable complaints={activeComplaints} baseDetailPath="/citizen/complaints" />}
      {tab === "notifications" && (
        <Card>
          <CardHeader className="flex flex-row items-center gap-3">
            <Avatar name={firebaseUser?.displayName || "Citizen"} className="h-9 w-9" />
            <div><CardTitle>Notification Activity Log</CardTitle><p className="text-xs text-muted-foreground">Last updated {formatDateTime(new Date())}</p></div>
          </CardHeader>
          <CardContent className="p-0"><NotificationList /></CardContent>
        </Card>
      )}
    </div>
  );
}
