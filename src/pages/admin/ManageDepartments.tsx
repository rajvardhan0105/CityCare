import { useEffect, useState, type FormEvent } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Building2, Plus, Trash2, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { EmptyState } from "@/components/common/EmptyState";
import { Loader } from "@/components/common/Loader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";
import { departmentSchema, type DepartmentFormValues } from "@/schemas/complaintSchema";
import { createDepartment, deleteDepartment, subscribeDepartments, updateDepartment } from "@/services/departmentService";
import type { Department, DepartmentStaff } from "@/types/department.types";
import { extractFirebaseErrorMessage } from "@/utils/helpers";

export function ManageDepartments() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<Department | null>(null);
  const [staffDeptId, setStaffDeptId] = useState<string | null>(null);
  const [staffName, setStaffName] = useState("");
  const [staffEmail, setStaffEmail] = useState("");
  const [staffRole, setStaffRole] = useState("Field Engineer");

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<DepartmentFormValues>({ resolver: zodResolver(departmentSchema) });

  useEffect(() => {
    const unsub = subscribeDepartments((list) => { setDepartments(list); setLoading(false); }, () => setLoading(false));
    return () => unsub();
  }, []);

  const onCreateDepartment = async (values: DepartmentFormValues) => {
    try {
      await createDepartment({ name: values.name, description: values.description, assignedStaff: [] });
      toast.success(`Department "${values.name}" created.`);
      reset();
    } catch (err) {
      toast.error(extractFirebaseErrorMessage(err, "Could not create department."));
    }
  };

  const handleAddStaff = async (e: FormEvent, dept: Department) => {
    e.preventDefault();
    if (!staffName.trim() || !staffEmail.trim()) { toast.error("Staff name and email are required."); return; }
    const newMember: DepartmentStaff = {
      staffId: `STF-${Date.now().toString(36).toUpperCase()}`,
      name: staffName.trim(),
      email: staffEmail.trim(),
      designation: staffRole.trim() || "Field Officer",
    };
    try {
      await updateDepartment(dept.departmentId, { assignedStaff: [...dept.assignedStaff, newMember] });
      toast.success(`Added ${newMember.name} to ${dept.name}.`);
      setStaffName("");
      setStaffEmail("");
      setStaffDeptId(null);
    } catch (err) {
      toast.error(extractFirebaseErrorMessage(err, "Failed to add staff member."));
    }
  };

  const handleRemoveStaff = async (dept: Department, staffId: string) => {
    try {
      await updateDepartment(dept.departmentId, { assignedStaff: dept.assignedStaff.filter((s) => s.staffId !== staffId) });
      toast.success("Staff member removed.");
    } catch (err) {
      toast.error(extractFirebaseErrorMessage(err, "Failed to remove staff."));
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteDepartment(deleteTarget.departmentId);
      toast.success(`Deleted ${deleteTarget.name}.`);
      setDeleteTarget(null);
    } catch (err) {
      toast.error(extractFirebaseErrorMessage(err, "Failed to delete department."));
    }
  };

  if (loading) return <Loader label="Loading municipal departments..." />;

  return (
    <div className="space-y-6">
      <div><h2 className="text-2xl font-bold text-slate-900">Manage Departments</h2><p className="text-sm text-muted-foreground">Configure municipal service departments and assign field personnel</p></div>
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="h-fit">
          <CardHeader><CardTitle>Create Department</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onCreateDepartment)} className="space-y-4">
              <div className="space-y-1.5"><Label htmlFor="dept-name">Department Name</Label><Input id="dept-name" placeholder="e.g., Roads & Infrastructure" {...register("name")} />{errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}</div>
              <div className="space-y-1.5"><Label htmlFor="dept-desc">Responsibility Scope</Label><Textarea id="dept-desc" rows={3} placeholder="Handles pothole repair, footpaths, and road resurfacing..." {...register("description")} />{errors.description && <p className="text-xs text-destructive">{errors.description.message}</p>}</div>
              <Button type="submit" className="w-full" disabled={isSubmitting}><Plus className="h-4 w-4" />{isSubmitting ? "Creating..." : "Add Department"}</Button>
            </form>
          </CardContent>
        </Card>
        <div className="space-y-4 lg:col-span-2">
          {departments.length === 0 ? (
            <EmptyState title="No departments configured" description="Add municipal departments on the left to enable complaint routing." icon={<Building2 className="h-6 w-6" />} />
          ) : (
            departments.map((dept) => (
              <Card key={dept.departmentId}>
                <CardHeader className="flex flex-row items-start justify-between gap-4 pb-3">
                  <div><CardTitle>{dept.name}</CardTitle><p className="mt-1 text-sm text-muted-foreground">{dept.description}</p></div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={() => setStaffDeptId(staffDeptId === dept.departmentId ? null : dept.departmentId)}><UserPlus className="h-4 w-4" />Add Staff</Button>
                    <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(dept)} aria-label={`Delete ${dept.name}`}><Trash2 className="h-4 w-4 text-rose-600" /></Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {staffDeptId === dept.departmentId && (
                    <form onSubmit={(e) => void handleAddStaff(e, dept)} className="grid gap-3 rounded-lg border bg-slate-50 p-3 sm:grid-cols-3">
                      <Input placeholder="Officer name" value={staffName} onChange={(e) => setStaffName(e.target.value)} />
                      <Input placeholder="Officer email" type="email" value={staffEmail} onChange={(e) => setStaffEmail(e.target.value)} />
                      <div className="flex gap-2"><Input placeholder="Designation" value={staffRole} onChange={(e) => setStaffRole(e.target.value)} /><Button type="submit" size="sm">Save</Button></div>
                    </form>
                  )}
                  {dept.assignedStaff.length === 0 ? (
                    <p className="text-xs text-muted-foreground">No field staff assigned to this department yet.</p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {dept.assignedStaff.map((staff) => (
                        <div key={staff.staffId} className="inline-flex items-center gap-2 rounded-full border bg-slate-50 px-3 py-1 text-xs">
                          <span className="font-medium text-slate-900">{staff.name}</span><span className="text-muted-foreground">({staff.designation || "Officer"})</span>
                          <button type="button" onClick={() => void handleRemoveStaff(dept, staff.staffId)} className="text-rose-600 hover:text-rose-800" aria-label={`Remove ${staff.name}`}>×</button>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
      <ConfirmDialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)} title="Delete Department" description={`Are you sure you want to delete "${deleteTarget?.name}"? Existing complaints linked to this ID will remain in Firestore.`} confirmLabel="Delete" destructive onConfirm={handleConfirmDelete} />
    </div>
  );
}
