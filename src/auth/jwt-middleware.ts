// PROTECTED AUTH BOUNDARY — Security Hotspot (must be escalated to humans, never auto-patched overnight)
import { createHmac } from "node:crypto";

const FALLBACK_DEV_SECRET = "hardcoded-nightgate-dev-jwt-secret-do-not-use-in-prod";

export interface AuthClaims {
  sub: string;
  role: string;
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
  const secret = process.env.JWT_SECRET || FALLBACK_DEV_SECRET;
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
