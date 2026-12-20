import { deleteDoc, doc, onSnapshot, orderBy, query, serverTimestamp, setDoc, updateDoc, type Unsubscribe } from "firebase/firestore";
import { isLocalDemoMode } from "@/config/app.config";
import { departmentDoc, departmentsCollection } from "@/firebase/firestore";
import { localDemoStore } from "@/services/localDemoStore";
import type { Department, DepartmentInput, DepartmentStaff } from "@/types/department.types";
import { toDateValue } from "@/utils/formatDate";

function mapStaff(raw: unknown): DepartmentStaff[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is Record<string, unknown> => typeof item === "object" && item !== null)
    .map((item) => ({
      staffId: String(item.staffId ?? ""),
      name: String(item.name ?? ""),
      email: String(item.email ?? ""),
      phone: typeof item.phone === "string" ? item.phone : undefined,
      designation: typeof item.designation === "string" ? item.designation : undefined,
    }))
    .filter((s) => Boolean(s.staffId && s.name));
}

export function subscribeDepartments(onData: (departments: Department[]) => void, onError?: (error: Error) => void): Unsubscribe {
  if (isLocalDemoMode()) return localDemoStore.subscribeDepartments(onData);
  const q = query(departmentsCollection(), orderBy("createdAt", "desc"));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(
        snapshot.docs.map((d) => {
          const data = d.data();
          return {
            departmentId: String(data.departmentId ?? d.id),
            name: String(data.name ?? ""),
            description: String(data.description ?? ""),
            assignedStaff: mapStaff(data.assignedStaff),
            createdAt: toDateValue(data.createdAt),
          };
        })
      );
    },
    (err) => onError?.(err)
  );
}

export async function createDepartment(input: DepartmentInput): Promise<string> {
  if (isLocalDemoMode()) return localDemoStore.createDepartment(input);
  const ref = doc(departmentsCollection());
  await setDoc(ref, {
    departmentId: ref.id,
    name: input.name.trim(),
    description: input.description.trim(),
    assignedStaff: input.assignedStaff ?? [],
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateDepartment(departmentId: string, input: Partial<DepartmentInput>): Promise<void> {
  if (isLocalDemoMode()) {
    localDemoStore.updateDepartment(departmentId, input);
    return;
  }
  const payload: Record<string, unknown> = {};
  if (input.name !== undefined) payload.name = input.name.trim();
  if (input.description !== undefined) payload.description = input.description.trim();
  if (input.assignedStaff !== undefined) payload.assignedStaff = input.assignedStaff;
  await updateDoc(departmentDoc(departmentId), payload);
}

export async function deleteDepartment(departmentId: string): Promise<void> {
  if (isLocalDemoMode()) {
    localDemoStore.deleteDepartment(departmentId);
    return;
  }
  await deleteDoc(departmentDoc(departmentId));
}
