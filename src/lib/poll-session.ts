import { createHmac, randomUUID } from "node:crypto";

export const POLL_SESSION_COOKIE = "session_id";
export const POLL_SESSION_MAX_AGE = 60 * 60 * 24 * 365;

export function createPollSessionId() {
  return randomUUID();
}

export function createVoterHash(sessionId: string, secret: string) {
  return createHmac("sha256", secret).update(sessionId).digest("hex");
}
