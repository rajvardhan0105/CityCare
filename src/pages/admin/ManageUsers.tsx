import { useEffect, useMemo, useState } from "react";
import { Search, Shield, UserCheck, UserX } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { Loader } from "@/components/common/Loader";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAuth } from "@/hooks/useAuth";
import { useDebounce } from "@/hooks/useDebounce";
import { adminToggleUserActive, adminUpdateUserRole, subscribeAllUsers } from "@/services/userService";
import type { UserProfile, UserRole } from "@/types/user.types";
import { formatShortDate } from "@/utils/formatDate";
import { extractFirebaseErrorMessage } from "@/utils/helpers";

export function ManageUsers() {
  const { firebaseUser } = useAuth();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | UserRole>("all");
  const [pendingAction, setPendingAction] = useState<{ user: UserProfile; type: "role" | "status" } | null>(null);
  const [processing, setProcessing] = useState(false);
  const debouncedSearch = useDebounce(search, 250);

  useEffect(() => {
    const unsub = subscribeAllUsers((list) => { setUsers(list); setLoading(false); }, () => setLoading(false));
    return () => unsub();
  }, []);

  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== "all" && u.role !== roleFilter) return false;
      if (q && !u.name.toLowerCase().includes(q) && !u.email.toLowerCase().includes(q) && !u.phone.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [users, debouncedSearch, roleFilter]);

  const handleConfirm = async () => {
    if (!pendingAction) return;
    setProcessing(true);
    try {
      const { user, type } = pendingAction;
      if (type === "role") {
        const nextRole: UserRole = user.role === "admin" ? "citizen" : "admin";
        await adminUpdateUserRole(user.uid, nextRole);
        toast.success(`Updated ${user.name}'s server claim to ${nextRole}.`);
      } else {
        const nextActive = user.isActive === false;
        await adminToggleUserActive(user.uid, nextActive);
        toast.success(`${user.name} has been ${nextActive ? "reactivated" : "deactivated"}.`);
      }
      setPendingAction(null);
    } catch (err) {
      toast.error(extractFirebaseErrorMessage(err, "Failed to update user account."));
    } finally {
      setProcessing(false);
    }
  };

  if (loading) return <Loader label="Loading registered users..." />;

  return (
    <div className="space-y-6">
      <div><h2 className="text-2xl font-bold text-slate-900">Manage Users</h2><p className="text-sm text-muted-foreground">Manage citizen accounts and server-enforced Firebase Auth Admin custom claims</p></div>
      <div className="flex flex-wrap gap-3 rounded-xl border bg-white p-4">
        <div className="relative min-w-[220px] flex-1"><Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, email, or phone..." className="pl-9" /></div>
        <Select className="w-44" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value as "all" | UserRole)}><option value="all">All Roles</option><option value="citizen">Citizens</option><option value="admin">Administrators</option></Select>
      </div>
      <div className="rounded-xl border bg-white">
        <Table>
          <TableHeader><TableRow><TableHead>User</TableHead><TableHead>Phone</TableHead><TableHead>Role Claim</TableHead><TableHead>Account Status</TableHead><TableHead>Joined</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
          <TableBody>
            {filtered.map((user) => {
              const isSelf = user.uid === firebaseUser?.uid;
              return (
                <TableRow key={user.uid}>
                  <TableCell><div className="flex items-center gap-3"><Avatar src={user.profileImage} name={user.name} /><div><p className="font-medium text-slate-900">{user.name}</p><p className="text-xs text-muted-foreground">{user.email}</p></div></div></TableCell>
                  <TableCell className="text-xs">{user.phone || "—"}</TableCell>
                  <TableCell><Badge variant={user.role === "admin" ? "default" : "outline"} className="capitalize">{user.role}</Badge></TableCell>
                  <TableCell><Badge variant={user.isActive === false ? "destructive" : "secondary"}>{user.isActive === false ? "Disabled" : "Active"}</Badge></TableCell>
                  <TableCell className="text-xs text-muted-foreground">{formatShortDate(user.createdAt)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" size="sm" disabled={isSelf} onClick={() => setPendingAction({ user, type: "role" })}><Shield className="h-3.5 w-3.5" />{user.role === "admin" ? "Make Citizen" : "Make Admin"}</Button>
                      <Button variant="ghost" size="sm" disabled={isSelf} onClick={() => setPendingAction({ user, type: "status" })}>{user.isActive === false ? <UserCheck className="h-3.5 w-3.5 text-emerald-600" /> : <UserX className="h-3.5 w-3.5 text-rose-600" />}</Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
      <ConfirmDialog
        open={Boolean(pendingAction)}
        onOpenChange={(open) => !open && setPendingAction(null)}
        title={pendingAction?.type === "role" ? "Change User Role Claim" : "Update Account Status"}
        description={pendingAction?.type === "role" ? `Change ${pendingAction?.user.name}'s role to ${pendingAction?.user.role === "admin" ? "citizen" : "admin"}? This executes via Cloud Functions using Firebase Admin SDK.` : `Toggle account access for ${pendingAction?.user.name}?`}
        loading={processing}
        onConfirm={handleConfirm}
      />
    </div>
  );
}
