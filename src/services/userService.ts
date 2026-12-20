import { getDoc, onSnapshot, orderBy, query, serverTimestamp, updateDoc, type Unsubscribe } from "firebase/firestore";
import { isLocalDemoMode } from "@/config/app.config";
import { auth, updateProfile } from "@/firebase/auth";
import { userDoc, usersCollection } from "@/firebase/firestore";
import { createCallable } from "@/firebase/functions";
import { localDemoStore } from "@/services/localDemoStore";
import type { UpdateProfileInput, UserProfile, UserRole } from "@/types/user.types";
import { toDateValue } from "@/utils/formatDate";

const manageUserAccountFn = createCallable<
  { targetUid: string; role?: UserRole; isActive?: boolean },
  { success: boolean; role: UserRole; isActive: boolean }
>("manageUserAccount");

export async function getUserById(uid: string): Promise<UserProfile | null> {
  if (isLocalDemoMode()) return localDemoStore.getUser(uid);
  const snap = await getDoc(userDoc(uid));
  if (!snap.exists()) return null;
  const data = snap.data();
  return {
    uid: String(data.uid ?? uid),
    name: String(data.name ?? ""),
    email: String(data.email ?? ""),
    phone: String(data.phone ?? ""),
    role: data.role === "admin" ? "admin" : "citizen",
    profileImage: typeof data.profileImage === "string" ? data.profileImage : null,
    isActive: data.isActive !== false,
    createdAt: toDateValue(data.createdAt),
    updatedAt: toDateValue(data.updatedAt),
  };
}

export async function updateOwnProfile(uid: string, input: UpdateProfileInput): Promise<void> {
  if (isLocalDemoMode()) {
    localDemoStore.updateProfile(uid, input);
    return;
  }
  const updates: Record<string, unknown> = {
    name: input.name.trim(),
    phone: input.phone.trim(),
    updatedAt: serverTimestamp(),
  };
  if (input.profileImage !== undefined) updates.profileImage = input.profileImage;
  await updateDoc(userDoc(uid), updates);

  if (auth.currentUser && auth.currentUser.uid === uid) {
    await updateProfile(auth.currentUser, {
      displayName: input.name.trim(),
      ...(input.profileImage !== undefined ? { photoURL: input.profileImage } : {}),
    });
  }
}

export function subscribeAllUsers(onData: (users: UserProfile[]) => void, onError?: (error: Error) => void): Unsubscribe {
  if (isLocalDemoMode()) return localDemoStore.subscribeUsers(onData);
  const q = query(usersCollection(), orderBy("createdAt", "desc"));
  return onSnapshot(
    q,
    (snapshot) => {
      const users: UserProfile[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          uid: String(data.uid ?? d.id),
          name: String(data.name ?? ""),
          email: String(data.email ?? ""),
          phone: String(data.phone ?? ""),
          role: data.role === "admin" ? "admin" : "citizen",
          profileImage: typeof data.profileImage === "string" ? data.profileImage : null,
          isActive: data.isActive !== false,
          createdAt: toDateValue(data.createdAt),
          updatedAt: toDateValue(data.updatedAt),
        };
      });
      onData(users);
    },
    (err) => onError?.(err)
  );
}

export async function adminUpdateUserRole(targetUid: string, role: UserRole): Promise<void> {
  if (isLocalDemoMode()) {
    localDemoStore.adminManageUser(targetUid, { role });
    return;
  }
  await manageUserAccountFn({ targetUid, role });
}

export async function adminToggleUserActive(targetUid: string, isActive: boolean): Promise<void> {
  if (isLocalDemoMode()) {
    localDemoStore.adminManageUser(targetUid, { isActive });
    return;
  }
  await manageUserAccountFn({ targetUid, isActive });
}
