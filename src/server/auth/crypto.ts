import { hash, verify } from "@node-rs/argon2";
import { createHash, randomBytes } from "node:crypto";

/**
 * Argon2id parameters tuned for strong resistance to brute-force attacks
 * while staying responsive on standard server hardware.
 */
const ARGON2_OPTIONS = {
  memoryCost: 19456, // 19 MiB
  timeCost: 2,
  parallelism: 1,
} as const;

export async function hashPassword(plainPassword: string): Promise<string> {
  return hash(plainPassword, ARGON2_OPTIONS);
}

export async function verifyPassword(
  passwordHash: string,
  plainPassword: string,
): Promise<boolean> {
  return verify(passwordHash, plainPassword);
}

/** Generates a 256-bit cryptographically secure session token. */
export function generateSessionToken(): string {
  return randomBytes(32).toString("base64url");
}

/** SHA-256 hash stored in DB so leaked rows cannot hijack live sessions. */
export function hashSessionToken(rawToken: string): string {
  return createHash("sha256").update(rawToken).digest("hex");
}
