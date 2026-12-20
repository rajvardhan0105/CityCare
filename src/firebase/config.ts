import { getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { initializeAppCheck, ReCaptchaV3Provider } from "firebase/app-check";
import { connectAuthEmulator, getAuth, type Auth } from "firebase/auth";
import { connectFirestoreEmulator, getFirestore, type Firestore } from "firebase/firestore";
import { connectFunctionsEmulator, getFunctions, type Functions } from "firebase/functions";
import { connectStorageEmulator, getStorage, type FirebaseStorage } from "firebase/storage";
import { appConfig } from "@/config/app.config";

const firebaseConfig = {
  apiKey: appConfig.firebase.apiKey || "demo-api-key",
  authDomain: appConfig.firebase.authDomain || "demo-citycare.firebaseapp.com",
  projectId: appConfig.firebase.projectId || "demo-citycare",
  storageBucket: appConfig.firebase.storageBucket || "demo-citycare.appspot.com",
  messagingSenderId: appConfig.firebase.messagingSenderId || "000000000000",
  appId: appConfig.firebase.appId || "1:000000000000:web:000000000000",
};

export const firebaseApp: FirebaseApp = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
export const auth: Auth = getAuth(firebaseApp);
export const db: Firestore = getFirestore(firebaseApp);
export const storage: FirebaseStorage = getStorage(firebaseApp);
export const functions: Functions = getFunctions(firebaseApp);

let emulatorsConnected = false;

if (appConfig.firebase.useEmulators && typeof window !== "undefined" && !emulatorsConnected) {
  connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
  connectFirestoreEmulator(db, "127.0.0.1", 8080);
  connectStorageEmulator(storage, "127.0.0.1", 9199);
  connectFunctionsEmulator(functions, "127.0.0.1", 5001);
  emulatorsConnected = true;
}

if (typeof window !== "undefined" && !appConfig.firebase.useEmulators && appConfig.firebase.appCheckSiteKey) {
  initializeAppCheck(firebaseApp, {
    provider: new ReCaptchaV3Provider(appConfig.firebase.appCheckSiteKey),
    isTokenAutoRefreshEnabled: true,
  });
}
