import { useMemo, useState } from "react";
import { flexRender, getCoreRowModel, getPaginationRowModel, getSortedRowModel, useReactTable, type ColumnDef, type SortingState } from "@tanstack/react-table";
import { ArrowUpDown, ChevronLeft, ChevronRight, Eye } from "lucide-react";
import { Link } from "react-router-dom";
import { PriorityBadge, StatusBadge } from "@/components/complaints/StatusBadge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { Complaint } from "@/types/complaint.types";
import type { Department } from "@/types/department.types";
import { formatShortDate } from "@/utils/formatDate";

export function ComplaintTable({ complaints, departments = [], baseDetailPath }: { complaints: Complaint[]; departments?: Department[]; baseDetailPath: string }) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const deptLookup = useMemo(() => new Map(departments.map((d) => [d.departmentId, d.name])), [departments]);

  const columns = useMemo<ColumnDef<Complaint>[]>(
    () => [
      { accessorKey: "complaintId", header: "Ref ID", cell: ({ row }) => <span className="font-mono text-xs font-semibold text-primary">{row.original.complaintId}</span> },
      {
        accessorKey: "title",
        header: ({ column }) => (
          <button type="button" className="inline-flex items-center gap-1 font-medium" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
            Issue Title <ArrowUpDown className="h-3.5 w-3.5" />
          </button>
        ),
        cell: ({ row }) => (
          <div className="max-w-[240px]">
            <p className="truncate font-medium text-slate-900">{row.original.title}</p>
            <p className="truncate text-xs text-muted-foreground">{row.original.location}</p>
          </div>
        ),
      },
      { accessorKey: "category", header: "Category", cell: ({ row }) => <span className="text-xs">{row.original.category}</span> },
      { accessorKey: "priority", header: "Priority", cell: ({ row }) => <PriorityBadge priority={row.original.priority} /> },
      {
        accessorKey: "departmentId",
        header: "Department",
        cell: ({ row }) => <span className="text-xs text-slate-700">{row.original.departmentId ? deptLookup.get(row.original.departmentId) ?? row.original.departmentId : "Unassigned"}</span>,
      },
      { accessorKey: "status", header: "Status", cell: ({ row }) => <StatusBadge status={row.original.status} /> },
      {
        accessorKey: "createdAt",
        header: ({ column }) => (
          <button type="button" className="inline-flex items-center gap-1 font-medium" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
            Reported <ArrowUpDown className="h-3.5 w-3.5" />
          </button>
        ),
        cell: ({ row }) => <span className="text-xs text-muted-foreground">{formatShortDate(row.original.createdAt)}</span>,
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => <Link to={`${baseDetailPath}/${row.original.complaintId}`}><Button variant="ghost" size="sm"><Eye className="h-4 w-4" />View</Button></Link>,
      },
    ],
    [baseDetailPath, deptLookup]
  );

  const table = useReactTable({
    data: complaints,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 8 } },
  });

  return (
    <div className="space-y-4 rounded-xl border bg-white">
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((group) => (
            <TableRow key={group.id}>{group.headers.map((header) => <TableHead key={header.id}>{header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}</TableHead>)}</TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows.length === 0 ? (
            <TableRow><TableCell colSpan={columns.length} className="py-10 text-center">No complaints match the current filters.</TableCell></TableRow>
          ) : (
            table.getRowModel().rows.map((row) => <TableRow key={row.id}>{row.getVisibleCells().map((cell) => <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>)}</TableRow>)
          )}
        </TableBody>
      </Table>
      <div className="flex items-center justify-between border-t px-4 py-3 text-xs text-muted-foreground">
        <span>Page {table.getState().pagination.pageIndex + 1} of {Math.max(1, table.getPageCount())} ({complaints.length} total records)</span>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}><ChevronLeft className="h-4 w-4" />Prev</Button>
          <Button variant="outline" size="sm" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>Next<ChevronRight className="h-4 w-4" /></Button>
        </div>
      </div>
    </div>
  );
}
