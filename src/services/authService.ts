import { getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { isLocalDemoMode } from "@/config/app.config";
import {
  auth,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User,
} from "@/firebase/auth";
import { userDoc } from "@/firebase/firestore";
import { localDemoStore } from "@/services/localDemoStore";
import type { UserProfile, UserRole } from "@/types/user.types";
import { toDateValue } from "@/utils/formatDate";

export interface RegisterPayload {
  name: string;
  email: string;
  phone: string;
  password: string;
}

export async function resolveServerRole(user: User): Promise<UserRole> {
  try {
    const tokenResult = await user.getIdTokenResult(true);
    return tokenResult.claims.role === "admin" ? "admin" : "citizen";
  } catch {
    return "citizen";
  }
}

export async function registerCitizen(payload: RegisterPayload): Promise<UserProfile> {
  if (isLocalDemoMode()) {
    return localDemoStore.register(payload);
  }
  const credential = await createUserWithEmailAndPassword(auth, payload.email, payload.password);
  const { user } = credential;
  await updateProfile(user, { displayName: payload.name.trim() });

  const newProfile = {
    uid: user.uid,
    name: payload.name.trim(),
    email: payload.email.trim().toLowerCase(),
    phone: payload.phone.trim(),
    role: "citizen" as const,
    profileImage: null,
    isActive: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await setDoc(userDoc(user.uid), newProfile);
  return { ...newProfile, createdAt: new Date(), updatedAt: new Date() };
}

export async function loginUser(
  email: string,
  password: string
): Promise<{ user: User; role: UserRole; profile: UserProfile | null }> {
  if (isLocalDemoMode()) {
    return localDemoStore.login(email, password);
  }
  const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
  const role = await resolveServerRole(credential.user);
  const profile = await fetchUserProfile(credential.user.uid, role);
  return { user: credential.user, role, profile };
}

export async function demoQuickLogin(
  role: UserRole
): Promise<{ user: User; role: UserRole; profile: UserProfile }> {
  return localDemoStore.demoLogin(role);
}

export async function fetchUserProfile(uid: string, verifiedRole?: UserRole): Promise<UserProfile | null> {
  if (isLocalDemoMode()) {
    const profile = localDemoStore.getUser(uid);
    return profile && verifiedRole ? { ...profile, role: verifiedRole } : profile;
  }
  const snap = await getDoc(userDoc(uid));
  if (!snap.exists()) return null;
  const data = snap.data();
  return {
    uid: String(data.uid ?? uid),
    name: String(data.name ?? "Citizen"),
    email: String(data.email ?? ""),
    phone: String(data.phone ?? ""),
    role: verifiedRole ?? (data.role === "admin" ? "admin" : "citizen"),
    profileImage: typeof data.profileImage === "string" ? data.profileImage : null,
    isActive: data.isActive !== false,
    createdAt: toDateValue(data.createdAt),
    updatedAt: toDateValue(data.updatedAt),
  };
}

export async function logoutUser(): Promise<void> {
  if (isLocalDemoMode()) {
    localDemoStore.logout();
    return;
  }
  await signOut(auth);
}

export async function sendPasswordReset(email: string): Promise<void> {
  if (isLocalDemoMode()) {
    return;
  }
  await sendPasswordResetEmail(auth, email.trim());
}
