export const ADMIN_SESSION_COOKIE = "admin_session";
export const ADMIN_SESSION_MAX_AGE = 2 * 60 * 60;

export type SessionRole = "admin" | "user";

function bytesToBase64Url(bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlToBytes(value: string) {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
  const binary = atob(padded);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

async function signPayload(payload: string, secret: string) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(payload),
  );
  return bytesToBase64Url(new Uint8Array(signature));
}

export async function createSessionToken(
  secret: string,
  role: SessionRole,
  expiresAt: number,
) {
  if (!secret) {
    throw new Error("SESSION_SECRET is not configured");
  }

  const payload = JSON.stringify({
    role,
    exp: expiresAt,
  });
  const encodedPayload = bytesToBase64Url(
    new TextEncoder().encode(payload),
  );
  const signature = await signPayload(encodedPayload, secret);
  return `${encodedPayload}.${signature}`;
}

export async function createAdminSessionToken(secret: string) {
  return createSessionToken(
    secret,
    "admin",
    Math.floor(Date.now() / 1000) + ADMIN_SESSION_MAX_AGE,
  );
}

export async function createUserSessionToken(secret: string) {
  const now = new Date();
  const endOfMonth = new Date(
    now.getFullYear(),
    now.getMonth() + 1,
    0,
    23,
    59,
    59,
  );
  return createSessionToken(
    secret,
    "user",
    Math.floor(endOfMonth.getTime() / 1000),
  );
}

export async function verifySessionToken(
  token: string | undefined,
  secret: string,
): Promise<SessionRole | null> {
  if (!token || !secret) {
    return null;
  }

  const parts = token.split(".");
  if (parts.length !== 2) {
    return null;
  }

  const [encodedPayload, signature] = parts;
  const expectedSignature = await signPayload(encodedPayload, secret);
  if (signature.length !== expectedSignature.length) {
    return null;
  }

  let matched = true;
  for (let index = 0; index < signature.length; index += 1) {
    if (signature[index] !== expectedSignature[index]) {
      matched = false;
    }
  }
  if (!matched) {
    return null;
  }

  try {
    const payloadBytes = base64UrlToBytes(encodedPayload);
    const payload = JSON.parse(
      new TextDecoder().decode(payloadBytes),
    ) as { role?: string; exp?: number };
    if (
      typeof payload.exp !== "number" ||
      payload.exp <= Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    if (payload.role === "admin" || payload.role === "user") {
      return payload.role;
    }
    return null;
  } catch {
    return null;
  }
}

export async function verifyAdminSessionToken(
  token: string | undefined,
  secret: string,
) {
  return (await verifySessionToken(token, secret)) === "admin";
}
