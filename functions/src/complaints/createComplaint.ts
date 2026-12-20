import * as admin from "firebase-admin";
import { HttpsError, onCall } from "firebase-functions/v2/https";
import { createNotificationRecord } from "../notifications/createNotification";
import { createComplaintPayloadSchema, formatSequentialComplaintId } from "../utils/validators";

export const createComplaint = onCall(async (request) => {
  if (!request.auth?.uid) {
    throw new HttpsError("unauthenticated", "You must be signed in to submit a complaint.");
  }

  const parsed = createComplaintPayloadSchema.safeParse(request.data);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? "Invalid complaint submission data.";
    throw new HttpsError("invalid-argument", firstIssue);
  }

  const db = admin.firestore();
  const uid = request.auth.uid;
  const userRecordSnap = await db.collection("users").doc(uid).get();
  if (userRecordSnap.exists && userRecordSnap.data()?.isActive === false) {
    throw new HttpsError("permission-denied", "Your account is currently suspended.");
  }

  const currentYear = new Date().getFullYear();
  const counterRef = db.collection("counters").doc(`complaints_${currentYear}`);

  const complaintId = await db.runTransaction(async (transaction) => {
    const counterSnap = await transaction.get(counterRef);
    const nextSequence = counterSnap.exists ? Number(counterSnap.data()?.seq ?? 0) + 1 : 1;
    const generatedId = formatSequentialComplaintId(nextSequence, currentYear);

    const complaintRef = db.collection("complaints").doc(generatedId);
    const historyRef = db.collection("statusHistory").doc();

    transaction.set(counterRef, { seq: nextSequence, updatedAt: admin.firestore.FieldValue.serverTimestamp() }, { merge: true });

    transaction.set(complaintRef, {
      complaintId: generatedId,
      userId: uid,
      title: parsed.data.title,
      description: parsed.data.description,
      category: parsed.data.category,
      imageUrls: parsed.data.imageUrls,
      location: parsed.data.location,
      latitude: parsed.data.latitude,
      longitude: parsed.data.longitude,
      departmentId: null,
      assignedStaffId: null,
      status: "Submitted",
      priority: parsed.data.priority,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      resolvedAt: null,
    });

    transaction.set(historyRef, {
      historyId: historyRef.id,
      complaintId: generatedId,
      userId: uid,
      previousStatus: null,
      newStatus: "Submitted",
      updatedBy: uid,
      remarks: "Complaint logged by citizen via CityCare portal.",
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    await createNotificationRecord(
      db,
      {
        userId: uid,
        complaintId: generatedId,
        title: `Complaint ${generatedId} Submitted`,
        message: `Your issue "${parsed.data.title}" has been received and is awaiting municipal review.`,
      },
      transaction
    );

    return generatedId;
  });

  return {
    complaintId,
    status: "Submitted" as const,
  };
});
