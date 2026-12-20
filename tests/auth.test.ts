import { describe, expect, it, vi } from "vitest";
import type { User } from "firebase/auth";
import { loginSchema, profileUpdateSchema, registerSchema } from "@/schemas/authSchema";
import { resolveServerRole } from "@/services/authService";

describe("Authentication schemas & server role resolution", () => {
  it("validates login credentials with trimmed email", () => {
    const valid = loginSchema.safeParse({ email: "  citizen@citycare.org ", password: "Password1" });
    expect(valid.success).toBe(true);
    if (valid.success) {
      expect(valid.data.email).toBe("citizen@citycare.org");
    }

    const invalid = loginSchema.safeParse({ email: "not-an-email", password: "123" });
    expect(invalid.success).toBe(false);
  });

  it("enforces strong password and matching confirmation on registration", () => {
    const mismatch = registerSchema.safeParse({
      name: "Raj Kumar",
      email: "raj@example.com",
      phone: "+91 9876543210",
      password: "Password1",
      confirmPassword: "Password2",
    });
    expect(mismatch.success).toBe(false);

    const weak = registerSchema.safeParse({
      name: "Raj Kumar",
      email: "raj@example.com",
      phone: "+91 9876543210",
      password: "password",
      confirmPassword: "password",
    });
    expect(weak.success).toBe(false);

    const valid = registerSchema.safeParse({
      name: "Raj Kumar",
      email: "raj@example.com",
      phone: "+91 9876543210",
      password: "Password1",
      confirmPassword: "Password1",
    });
    expect(valid.success).toBe(true);
  });

  it("validates citizen profile updates", () => {
    expect(profileUpdateSchema.safeParse({ name: "A", phone: "123" }).success).toBe(false);
    expect(profileUpdateSchema.safeParse({ name: "Ananya Sharma", phone: "9876543210" }).success).toBe(true);
  });

  it("resolves server-verified custom claim role and defaults to citizen", async () => {
    const adminUser = {
      getIdTokenResult: vi.fn().mockResolvedValue({ claims: { role: "admin" } }),
    } as unknown as User;
    await expect(resolveServerRole(adminUser)).resolves.toBe("admin");

    const citizenUser = {
      getIdTokenResult: vi.fn().mockResolvedValue({ claims: {} }),
    } as unknown as User;
    await expect(resolveServerRole(citizenUser)).resolves.toBe("citizen");

    const failingUser = {
      getIdTokenResult: vi.fn().mockRejectedValue(new Error("Token refresh failed")),
    } as unknown as User;
    await expect(resolveServerRole(failingUser)).resolves.toBe("citizen");
  });
});
