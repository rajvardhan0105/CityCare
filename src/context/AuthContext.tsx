import { createContext, useEffect, useState, type ReactNode } from "react";
import { isLocalDemoMode } from "@/config/app.config";
import { auth, onAuthStateChanged, type User } from "@/firebase/auth";
import { fetchUserProfile, resolveServerRole } from "@/services/authService";
import { localDemoStore } from "@/services/localDemoStore";
import type { UserProfile, UserRole } from "@/types/user.types";

export interface AuthContextValue {
  firebaseUser: User | null;
  profile: UserProfile | null;
  role: UserRole | null;
  loading: boolean;
  refreshProfile: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(true);

  const loadUserState = async (user: User | null) => {
    if (!user) {
      setFirebaseUser(null);
      setProfile(null);
      setRole(null);
      setLoading(false);
      return;
    }
    try {
      const verifiedRole = await resolveServerRole(user);
      const userProfile = await fetchUserProfile(user.uid, verifiedRole);
      setFirebaseUser(user);
      setRole(verifiedRole);
      setProfile(userProfile);
    } catch {
      setFirebaseUser(user);
      setRole("citizen");
      setProfile(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isLocalDemoMode()) {
      return localDemoStore.subscribeAuth((user) => {
        void loadUserState(user);
      });
    }
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      void loadUserState(user);
    });
    return () => unsubscribe();
  }, []);

  const refreshProfile = async () => {
    const activeUser = isLocalDemoMode() ? localDemoStore.getCurrentSessionUser() : auth.currentUser;
    if (!activeUser) return;
    await loadUserState(activeUser);
  };

  return (
    <AuthContext.Provider value={{ firebaseUser, profile, role, loading, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}
