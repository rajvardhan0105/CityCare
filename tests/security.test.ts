import { readFileSync } from "node:fs";
import net from "node:net";
import path from "node:path";
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from "@firebase/rules-unit-testing";
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import { afterAll, beforeAll, beforeEach, describe, it } from "vitest";

function isEmulatorRunning(host = "127.0.0.1", port = 8080): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = net.createConnection({ host, port });
    const done = (result: boolean) => {
      socket.destroy();
      resolve(result);
    };
    socket.setTimeout(300);
    socket.once("connect", () => done(true));
    socket.once("error", () => done(false));
    socket.once("timeout", () => done(false));
  });
}

const emulatorAvailable = await isEmulatorRunning();

describe.skipIf(!emulatorAvailable)("Firestore Security Rules (CityCare Zero-Trust Checks)", () => {
  let testEnv: RulesTestEnvironment;

  beforeAll(async () => {
    const rules = readFileSync(path.resolve(process.cwd(), "firestore.rules"), "utf8");
    testEnv = await initializeTestEnvironment({
      projectId: "citycare-rules-test",
      firestore: { rules, host: "127.0.0.1", port: 8080 },
    });
  });

  beforeEach(async () => {
    await testEnv.clearFirestore();
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      const db = ctx.firestore();
      await setDoc(doc(db, "complaints", "CC-2026-0001"), {
        complaintId: "CC-2026-0001",
        userId: "citizen-1",
        title: "Broken Streetlight on 5th Cross",
        status: "Submitted",
      });
      await setDoc(doc(db, "statusHistory", "hist-1"), {
        historyId: "hist-1",
        complaintId: "CC-2026-0001",
        userId: "citizen-1",
        newStatus: "Submitted",
      });
    });
  });

  afterAll(async () => {
    await testEnv?.cleanup();
  });

  it("blocks self-promotion to admin on user registration", async () => {
    const db = testEnv.authenticatedContext("attacker-1").firestore();
    await assertFails(
      setDoc(doc(db, "users", "attacker-1"), {
        uid: "attacker-1",
        name: "Attacker",
        email: "attacker@example.com",
        role: "admin",
        isActive: true,
        createdAt: serverTimestamp(),
      })
    );
  });

  it("allows citizens to create their own citizen profile cleanly", async () => {
    const db = testEnv.authenticatedContext("citizen-2").firestore();
    await assertSucceeds(
      setDoc(doc(db, "users", "citizen-2"), {
        uid: "citizen-2",
        name: "Citizen Two",
        email: "citizen2@example.com",
        phone: "9876543210",
        role: "citizen",
        isActive: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
  });

  it("enforces owner/admin read isolation on complaints and statusHistory", async () => {
    const ownerDb = testEnv.authenticatedContext("citizen-1").firestore();
    const strangerDb = testEnv.authenticatedContext("citizen-2").firestore();
    const adminDb = testEnv.authenticatedContext("admin-1", { role: "admin" }).firestore();

    await assertSucceeds(getDoc(doc(ownerDb, "complaints", "CC-2026-0001")));
    await assertSucceeds(getDoc(doc(ownerDb, "statusHistory", "hist-1")));
    await assertSucceeds(getDoc(doc(adminDb, "complaints", "CC-2026-0001")));

    await assertFails(getDoc(doc(strangerDb, "complaints", "CC-2026-0001")));
    await assertFails(getDoc(doc(strangerDb, "statusHistory", "hist-1")));
  });

  it("prevents direct client writes to complaints even for admins (must use Cloud Functions)", async () => {
    const adminDb = testEnv.authenticatedContext("admin-1", { role: "admin" }).firestore();
    await assertFails(updateDoc(doc(adminDb, "complaints", "CC-2026-0001"), { status: "Resolved" }));
  });
});
