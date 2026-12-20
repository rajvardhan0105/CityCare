import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/utils/helpers";

export function StatCard({ title, value, subtitle, icon: Icon, accentClass = "bg-sky-100 text-sky-700" }: { title: string; value: string | number; subtitle?: string; icon: LucideIcon; accentClass?: string }) {
  return (
    <Card>
      <CardContent className="flex items-start justify-between p-5">
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{title}</p>
          <p className="text-2xl font-bold text-slate-900 sm:text-3xl">{value}</p>
          {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
        </div>
        <div className={cn("rounded-xl p-3", accentClass)}><Icon className="h-5 w-5" /></div>
      </CardContent>
    </Card>
  );
}
