import { Calendar, Clock, MapPin, Tag, ThumbsUp } from "lucide-react";
import { Link } from "react-router-dom";
import { PriorityBadge, StatusBadge } from "@/components/complaints/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import type { Complaint } from "@/types/complaint.types";
import { formatShortDate } from "@/utils/formatDate";
import { cn, getSlaInfo } from "@/utils/helpers";

export function ComplaintCard({ complaint, detailsHref }: { complaint: Complaint; detailsHref: string }) {
  const sla = getSlaInfo({
    priority: complaint.priority,
    status: complaint.status,
    createdAt: complaint.createdAt,
    resolvedAt: complaint.resolvedAt,
  });

  return (
    <Card className="flex flex-col justify-between transition-shadow hover:shadow-md">
      <CardHeader className="space-y-2 pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs font-semibold text-primary">{complaint.complaintId}</span>
          <div className="flex items-center gap-1.5"><PriorityBadge priority={complaint.priority} /><StatusBadge status={complaint.status} /></div>
        </div>
        <h3 className="line-clamp-1 text-base font-semibold text-slate-900">{complaint.title}</h3>
      </CardHeader>
      <CardContent className="space-y-3 pb-4">
        <p className="line-clamp-2 text-sm text-muted-foreground">{complaint.description}</p>
        <div className="space-y-1.5 text-xs text-slate-600">
          <div className="flex items-center gap-1.5"><Tag className="h-3.5 w-3.5 text-slate-400" /><span>{complaint.category}</span></div>
          <div className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-slate-400" /><span className="line-clamp-1">{complaint.location}</span></div>
          <div className="flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5 text-slate-400" /><span>Submitted {formatShortDate(complaint.createdAt)}</span></div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <span className={cn("inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium", sla.toneClass)}>
            <Clock className="h-3 w-3" />{sla.label}
          </span>
          {(complaint.upvotes ?? 0) > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
              <ThumbsUp className="h-3 w-3 text-primary" />{complaint.upvotes}
            </span>
          )}
        </div>
      </CardContent>
      <CardFooter className="border-t pt-3">
        <Link to={detailsHref} className="w-full"><Button variant="outline" size="sm" className="w-full">View Full Details & Timeline</Button></Link>
      </CardFooter>
    </Card>
  );
}
