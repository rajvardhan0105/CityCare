import * as React from "react";
import { cn, getInitials } from "@/utils/helpers";

export function Avatar({ src, name, className }: { src?: string | null; name: string; className?: string }) {
  const [failed, setFailed] = React.useState(false);
  return (
    <div className={cn("relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/10 text-sm font-semibold text-primary", className)}>
      {src && !failed ? <img src={src} alt={name} className="h-full w-full object-cover" onError={() => setFailed(true)} /> : <span>{getInitials(name)}</span>}
    </div>
  );
}

export function Tabs({ tabs, activeTab, onChange, className }: { tabs: Array<{ id: string; label: string }>; activeTab: string; onChange: (id: string) => void; className?: string }) {
  return (
    <div className={cn("inline-flex flex-wrap gap-1 rounded-lg bg-muted p-1 text-muted-foreground", className)} role="tablist">
      {tabs.map((tab) => {
        const active = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.id)}
            className={cn("rounded-md px-3 py-1.5 text-sm font-medium transition-all", active ? "bg-background text-foreground shadow-sm" : "hover:text-foreground")}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
