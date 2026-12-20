import * as admin from "firebase-admin";

export async function rebuildOverviewAnalytics(db: admin.firestore.Firestore): Promise<void> {
  const snapshot = await db.collection("complaints").get();

  let pending = 0;
  let inProgress = 0;
  let resolved = 0;
  let rejected = 0;

  const byCategory: Record<string, number> = {};
  const byDepartment: Record<string, { count: number; resolved: number }> = {};

  for (const docSnap of snapshot.docs) {
    const data = docSnap.data();
    const status = String(data.status ?? "Submitted");
    const category = String(data.category ?? "Other Public Issues");
    const deptKey = typeof data.departmentId === "string" && data.departmentId.trim() ? data.departmentId : "unassigned";

    if (status === "Submitted" || status === "Under Review" || status === "Assigned") {
      pending += 1;
    } else if (status === "In Progress") {
      inProgress += 1;
    } else if (status === "Resolved") {
      resolved += 1;
    } else if (status === "Rejected") {
      rejected += 1;
    }

    byCategory[category] = (byCategory[category] ?? 0) + 1;
    if (!byDepartment[deptKey]) {
      byDepartment[deptKey] = { count: 0, resolved: 0 };
    }
    byDepartment[deptKey].count += 1;
    if (status === "Resolved") {
      byDepartment[deptKey].resolved += 1;
    }
  }

  const total = snapshot.size;
  const resolutionRate = total > 0 ? Math.round((resolved / total) * 1000) / 10 : 0;

  await db.collection("analytics").doc("overview").set({
    total,
    pending,
    inProgress,
    resolved,
    rejected,
    resolutionRate,
    byCategory,
    byDepartment,
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  });
}
