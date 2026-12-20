import { getDoc, onSnapshot, orderBy, query, where, type DocumentData, type Unsubscribe } from "firebase/firestore";
import { isLocalDemoMode } from "@/config/app.config";
import { complaintDoc, complaintsCollection, statusHistoryCollection } from "@/firebase/firestore";
import { createCallable } from "@/firebase/functions";
import { localDemoStore } from "@/services/localDemoStore";
import type {
  Complaint,
  ComplaintCategory,
  ComplaintPriority,
  ComplaintStatus,
  CreateComplaintInput,
  StatusHistoryEntry,
  UpdateComplaintStatusInput,
} from "@/types/complaint.types";
import { toDateValue } from "@/utils/formatDate";

const createComplaintFn = createCallable<CreateComplaintInput, { complaintId: string; status: ComplaintStatus }>("createComplaint");
const updateComplaintStatusFn = createCallable<UpdateComplaintStatusInput, { success: boolean; complaintId: string; status: ComplaintStatus }>("updateComplaintStatus");

function mapComplaintDoc(id: string, data: DocumentData): Complaint {
  return {
    complaintId: String(data.complaintId ?? id),
    userId: String(data.userId ?? ""),
    title: String(data.title ?? ""),
    description: String(data.description ?? ""),
    category: data.category as ComplaintCategory,
    imageUrls: Array.isArray(data.imageUrls) ? data.imageUrls.filter((u): u is string => typeof u === "string") : [],
    location: String(data.location ?? ""),
    latitude: typeof data.latitude === "number" ? data.latitude : 0,
    longitude: typeof data.longitude === "number" ? data.longitude : 0,
    departmentId: typeof data.departmentId === "string" ? data.departmentId : null,
    assignedStaffId: typeof data.assignedStaffId === "string" ? data.assignedStaffId : null,
    status: (data.status as ComplaintStatus) ?? "Submitted",
    priority: (data.priority as ComplaintPriority) ?? "Medium",
    upvotes: typeof data.upvotes === "number" ? data.upvotes : 0,
    upvotedBy: Array.isArray(data.upvotedBy) ? data.upvotedBy.filter((u): u is string => typeof u === "string") : [],
    createdAt: toDateValue(data.createdAt),
    updatedAt: toDateValue(data.updatedAt),
    resolvedAt: toDateValue(data.resolvedAt),
  };
}

export async function createComplaint(input: CreateComplaintInput) {
  if (isLocalDemoMode()) return localDemoStore.createComplaint(input);
  return (await createComplaintFn(input)).data;
}

export async function updateComplaintStatus(input: UpdateComplaintStatusInput) {
  if (isLocalDemoMode()) return localDemoStore.updateComplaintStatus(input);
  return (await updateComplaintStatusFn(input)).data;
}

export async function toggleComplaintUpvote(complaintId: string, userId: string): Promise<void> {
  if (isLocalDemoMode()) {
    localDemoStore.toggleUpvote(complaintId, userId);
  }
}

export async function getComplaintById(complaintId: string): Promise<Complaint | null> {
  if (isLocalDemoMode()) return localDemoStore.getComplaint(complaintId);
  const snap = await getDoc(complaintDoc(complaintId));
  return snap.exists() ? mapComplaintDoc(snap.id, snap.data()) : null;
}

export function subscribeComplaintById(complaintId: string, onData: (complaint: Complaint | null) => void, onError?: (error: Error) => void): Unsubscribe {
  if (isLocalDemoMode()) return localDemoStore.subscribeComplaint(complaintId, onData);
  return onSnapshot(
    complaintDoc(complaintId),
    (snap) => onData(snap.exists() ? mapComplaintDoc(snap.id, snap.data()) : null),
    (err) => onError?.(err)
  );
}

export function subscribeCitizenComplaints(userId: string, onData: (complaints: Complaint[]) => void, onError?: (error: Error) => void): Unsubscribe {
  if (isLocalDemoMode()) return localDemoStore.subscribeCitizenComplaints(userId, onData);
  const q = query(complaintsCollection(), where("userId", "==", userId), orderBy("createdAt", "desc"));
  return onSnapshot(q, (snapshot) => onData(snapshot.docs.map((d) => mapComplaintDoc(d.id, d.data()))), (err) => onError?.(err));
}

export function subscribeAllComplaints(onData: (complaints: Complaint[]) => void, onError?: (error: Error) => void): Unsubscribe {
  if (isLocalDemoMode()) return localDemoStore.subscribeAllComplaints(onData);
  const q = query(complaintsCollection(), orderBy("createdAt", "desc"));
  return onSnapshot(q, (snapshot) => onData(snapshot.docs.map((d) => mapComplaintDoc(d.id, d.data()))), (err) => onError?.(err));
}

export function subscribeStatusHistory(complaintId: string, onData: (history: StatusHistoryEntry[]) => void, onError?: (error: Error) => void): Unsubscribe {
  if (isLocalDemoMode()) return localDemoStore.subscribeHistory(complaintId, onData);
  const q = query(statusHistoryCollection(), where("complaintId", "==", complaintId), orderBy("createdAt", "asc"));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(
        snapshot.docs.map((d) => {
          const data = d.data();
          return {
            historyId: String(data.historyId ?? d.id),
            complaintId: String(data.complaintId ?? complaintId),
            previousStatus: (data.previousStatus as ComplaintStatus | null) ?? null,
            newStatus: (data.newStatus as ComplaintStatus) ?? "Submitted",
            updatedBy: String(data.updatedBy ?? ""),
            remarks: String(data.remarks ?? ""),
            createdAt: toDateValue(data.createdAt),
          };
        })
      );
    },
    (err) => onError?.(err)
  );
}
