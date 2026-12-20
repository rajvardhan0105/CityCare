import { httpsCallable } from "firebase/functions";
import { functions } from "@/firebase/config";

export function createCallable<TReq, TRes>(name: string) {
  return httpsCallable<TReq, TRes>(functions, name);
}

export { functions };
