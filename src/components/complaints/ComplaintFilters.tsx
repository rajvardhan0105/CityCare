import { RotateCcw, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type { ComplaintFiltersState } from "@/types/complaint.types";
import type { Department } from "@/types/department.types";
import { COMPLAINT_CATEGORIES, COMPLAINT_PRIORITIES, COMPLAINT_STATUSES } from "@/utils/constants";

export function ComplaintFilters({
  filters,
  onChange,
  onReset,
  departments = [],
  showDepartmentFilter = false,
}: {
  filters: ComplaintFiltersState;
  onChange: (next: ComplaintFiltersState) => void;
  onReset: () => void;
  departments?: Department[];
  showDepartmentFilter?: boolean;
}) {
  return (
    <div className="grid gap-3 rounded-xl border bg-white p-4 sm:grid-cols-2 lg:grid-cols-6">
      <div className="relative lg:col-span-2">
        <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
        <Input value={filters.search} onChange={(e) => onChange({ ...filters, search: e.target.value })} placeholder="Search by ID, title, or location..." className="pl-9" />
      </div>
      <Select aria-label="Filter by status" value={filters.status} onChange={(e) => onChange({ ...filters, status: e.target.value as ComplaintFiltersState["status"] })}>
        <option value="All">All Statuses</option>
        {COMPLAINT_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
      </Select>
      <Select aria-label="Filter by category" value={filters.category} onChange={(e) => onChange({ ...filters, category: e.target.value as ComplaintFiltersState["category"] })}>
        <option value="All">All Categories</option>
        {COMPLAINT_CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
      </Select>
      <Select aria-label="Filter by priority" value={filters.priority} onChange={(e) => onChange({ ...filters, priority: e.target.value as ComplaintFiltersState["priority"] })}>
        <option value="All">All Priorities</option>
        {COMPLAINT_PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
      </Select>
      <div className="flex gap-2">
        {showDepartmentFilter && (
          <Select aria-label="Filter by department" value={filters.departmentId} onChange={(e) => onChange({ ...filters, departmentId: e.target.value })}>
            <option value="All">All Depts</option>
            {departments.map((d) => <option key={d.departmentId} value={d.departmentId}>{d.name}</option>)}
          </Select>
        )}
        <Button variant="outline" size="icon" onClick={onReset} title="Reset filters"><RotateCcw className="h-4 w-4" /></Button>
      </div>
    </div>
  );
}
