import * as admin from "firebase-admin";
import { HttpsError, onCall } from "firebase-functions/v2/https";
import { createNotificationRecord } from "../notifications/createNotification";
import {
  type ComplaintStatus,
  isValidStatusTransition,
  updateComplaintStatusPayloadSchema,
} from "../utils/validators";

export const updateComplaintStatus = onCall(async (request) => {
  if (!request.auth?.uid) {
    throw new HttpsError("unauthenticated", "Authentication required.");
  }
  if (request.auth.token.role !== "admin") {
    throw new HttpsError("permission-denied", "Administrator privileges are required to update complaint statuses.");
  }

  const parsed = updateComplaintStatusPayloadSchema.safeParse(request.data);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? "Invalid status update payload.";
    throw new HttpsError("invalid-argument", firstIssue);
  }

  const db = admin.firestore();
  const { complaintId, newStatus, departmentId, assignedStaffId, remarks } = parsed.data;
  const complaintRef = db.collection("complaints").doc(complaintId);

  const result = await db.runTransaction(async (transaction) => {
    const complaintSnap = await transaction.get(complaintRef);
    if (!complaintSnap.exists) {
      throw new HttpsError("not-found", `Complaint ${complaintId} was not found.`);
    }

    const existing = complaintSnap.data()!;
    const currentStatus = (existing.status as ComplaintStatus) ?? "Submitted";

    if (!isValidStatusTransition(currentStatus, newStatus)) {
      throw new HttpsError(
        "failed-precondition",
        `Invalid workflow transition from "${currentStatus}" to "${newStatus}".`
      );
    }

    const nextDepartmentId = departmentId !== undefined ? departmentId : existing.departmentId ?? null;
    const nextStaffId = assignedStaffId !== undefined ? assignedStaffId : existing.assignedStaffId ?? null;

    if (newStatus === "Assigned" && !nextDepartmentId) {
      throw new HttpsError("invalid-argument", "A municipal department must be selected when marking a complaint as Assigned.");
    }

    const updatePayload: Record<string, unknown> = {
      status: newStatus,
      departmentId: nextDepartmentId,
      assignedStaffId: nextStaffId,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    if (newStatus === "Resolved" && !existing.resolvedAt) {
      updatePayload.resolvedAt = admin.firestore.FieldValue.serverTimestamp();
    }

    transaction.update(complaintRef, updatePayload);

    const historyRef = db.collection("statusHistory").doc();
    transaction.set(historyRef, {
      historyId: historyRef.id,
      complaintId,
      userId: String(existing.userId ?? ""),
      previousStatus: currentStatus,
      newStatus,
      updatedBy: request.auth!.uid,
      remarks,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    if (typeof existing.userId === "string" && existing.userId) {
      await createNotificationRecord(
        db,
        {
          userId: existing.userId,
          complaintId,
          title: `Complaint ${complaintId}: ${newStatus}`,
          message: remarks,
        },
        transaction
      );
    }

    return {
      success: true,
      complaintId,
      status: newStatus,
    };
  });

  return result;
});
