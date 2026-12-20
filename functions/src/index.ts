import * as admin from "firebase-admin";
import { HttpsError, onCall } from "firebase-functions/v2/https";
import { onDocumentWritten } from "firebase-functions/v2/firestore";
import { rebuildOverviewAnalytics } from "./analytics/generateAnalytics";
import { createComplaint } from "./complaints/createComplaint";
import { updateComplaintStatus } from "./complaints/updateComplaintStatus";
import { manageUserAccountPayloadSchema } from "./utils/validators";

if (!admin.apps.length) {
  admin.initializeApp();
}

export { createComplaint, updateComplaintStatus };

export const manageUserAccount = onCall(async (request) => {
  if (!request.auth?.uid) {
    throw new HttpsError("unauthenticated", "Authentication required.");
  }
  if (request.auth.token.role !== "admin") {
    throw new HttpsError("permission-denied", "Only administrators can modify user roles or account status.");
  }

  const parsed = manageUserAccountPayloadSchema.safeParse(request.data);
  if (!parsed.success) {
    throw new HttpsError("invalid-argument", parsed.error.issues[0]?.message ?? "Invalid user management payload.");
  }

  const { targetUid, role, isActive } = parsed.data;
  if (targetUid === request.auth.uid && (role === "citizen" || isActive === false)) {
    throw new HttpsError("failed-precondition", "You cannot demote or suspend your own active administrator account.");
  }

  const db = admin.firestore();
  const userRef = db.collection("users").doc(targetUid);
  const userSnap = await userRef.get();
  if (!userSnap.exists) {
    throw new HttpsError("not-found", "Target user profile does not exist.");
  }

  const existing = userSnap.data()!;
  const nextRole = role ?? (existing.role === "admin" ? "admin" : "citizen");
  const nextIsActive = isActive !== undefined ? isActive : existing.isActive !== false;

  const authUser = await admin.auth().getUser(targetUid);
  const currentClaims = authUser.customClaims ?? {};
  await admin.auth().setCustomUserClaims(targetUid, {
    ...currentClaims,
    role: nextRole,
  });

  if (isActive !== undefined) {
    await admin.auth().updateUser(targetUid, { disabled: !nextIsActive });
  }

  await userRef.update({
    role: nextRole,
    isActive: nextIsActive,
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  return {
    success: true,
    role: nextRole,
    isActive: nextIsActive,
  };
});

export const onComplaintWritten = onDocumentWritten("complaints/{complaintId}", async () => {
  await rebuildOverviewAnalytics(admin.firestore());
});

export const recomputeAnalytics = onCall(async (request) => {
  if (!request.auth?.uid) {
    throw new HttpsError("unauthenticated", "Authentication required.");
  }
  if (request.auth.token.role !== "admin") {
    throw new HttpsError("permission-denied", "Administrator privileges are required to rebuild analytics.");
  }

  await rebuildOverviewAnalytics(admin.firestore());
  return { success: true };
});
