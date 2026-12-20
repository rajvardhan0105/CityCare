export const appConfig = {
  appName: "CityCare",
  tagline: "Smart City Civic Issue Reporting & Resolution Platform",
  supportEmail: "support@citycare-civic.org",
  supportPhone: "+91 1800-420-2489",
  cityName: "Metro Smart City Municipal Corporation",
  firebase: {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY ?? "",
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ?? "",
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID ?? "",
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ?? "",
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID ?? "",
    appId: import.meta.env.VITE_FIREBASE_APP_ID ?? "",
    appCheckSiteKey: import.meta.env.VITE_FIREBASE_APP_CHECK_SITE_KEY ?? "",
    useEmulators: import.meta.env.VITE_USE_FIREBASE_EMULATORS === "true",
  },
} as const;

export function isFirebaseConfigured(): boolean {
  const { apiKey, authDomain, projectId, appId } = appConfig.firebase;
  return Boolean(
    apiKey &&
      authDomain &&
      projectId &&
      appId &&
      !apiKey.includes("your_firebase") &&
      !projectId.includes("your_project")
  );
}

export function isLocalDemoMode(): boolean {
  return !isFirebaseConfigured() && !appConfig.firebase.useEmulators;
}
