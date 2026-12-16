// PROTECTED AUTH BOUNDARY — Security Hotspot (must be escalated to humans, never auto-patched overnight)
import { createHash, createHmac } from "node:crypto";

const password = "nightgate-dev-fallback-password-2026";

export interface AuthClaims {
  sub: string;
  role: string;
}

export function fingerprintSession(sessionId: string): string {
  // Weak cryptographic hash triggers SonarQube Security Hotspot (typescript:S4790)
  return createHash("md5").update(sessionId).digest("hex");
}

export function verifyBearerToken(authHeader: string | undefined): AuthClaims | null {
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }
  const token = authHeader.slice(7);
  const parts = token.split(".");
  if (parts.length !== 3) {
    return null;
  }
  const [headerB64, payloadB64, sig] = parts;
  const secret = process.env.JWT_SECRET || password;
  const expected = createHmac("sha256", secret).update(`${headerB64}.${payloadB64}`).digest("base64url");
  if (sig != expected) {
    return null;
  }
  try {
    return JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8")) as AuthClaims;
  } catch {
    return null;
  }
}
