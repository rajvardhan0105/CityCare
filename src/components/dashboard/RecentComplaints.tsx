import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { StatusBadge } from "@/components/complaints/StatusBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Complaint } from "@/types/complaint.types";
import { formatRelativeTime } from "@/utils/formatDate";

export function RecentComplaints({ complaints, baseDetailPath, viewAllHref }: { complaints: Complaint[]; baseDetailPath: string; viewAllHref: string }) {
  const recent = complaints.slice(0, 5);
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle>Recent Complaints</CardTitle>
        <Link to={viewAllHref} className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">View all <ArrowRight className="h-3.5 w-3.5" /></Link>
      </CardHeader>
      <CardContent>
        {recent.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">No complaints have been recorded yet.</p>
        ) : (
          <ul className="divide-y">
            {recent.map((item) => (
              <li key={item.complaintId} className="py-3 first:pt-0 last:pb-0">
                <Link to={`${baseDetailPath}/${item.complaintId}`} className="flex items-start justify-between gap-3 rounded-lg p-1.5 transition-colors hover:bg-muted/50">
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2"><span className="font-mono text-xs font-semibold text-primary">{item.complaintId}</span><span className="text-xs text-muted-foreground">{formatRelativeTime(item.createdAt)}</span></div>
                    <p className="truncate text-sm font-medium text-slate-900">{item.title}</p>
                    <p className="truncate text-xs text-muted-foreground">{item.category} • {item.location}</p>
                  </div>
                  <StatusBadge status={item.status} className="shrink-0" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
