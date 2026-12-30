"use server";

import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_MAX_AGE,
  createAdminSessionToken,
  createUserSessionToken,
} from "@/lib/admin-auth";

function passwordsMatch(input: string, expected: string) {
  const inputHash = createHash("sha256").update(input).digest();
  const expectedHash = createHash("sha256").update(expected).digest();
  return timingSafeEqual(inputHash, expectedHash);
}

export async function enterSite(formData: FormData) {
  const password = String(formData.get("password") ?? "");
  const adminPassword = process.env.ADMIN_PASSWORD ?? "";
  const userPassword = process.env.USER_PASSWORD ?? "";
  const sessionSecret = process.env.SESSION_SECRET ?? "";

  if (!sessionSecret) {
    redirect("/enter?error=configuration");
  }

  const isAdmin =
    adminPassword.length > 0 && passwordsMatch(password, adminPassword);
  const isUser =
    userPassword.length > 0 && passwordsMatch(password, userPassword);

  if (!isAdmin && !isUser) {
    redirect("/enter?error=invalid");
  }

  const cookieStore = await cookies();
  if (isAdmin) {
    const token = await createAdminSessionToken(sessionSecret);
    cookieStore.set(ADMIN_SESSION_COOKIE, token, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: ADMIN_SESSION_MAX_AGE,
    });
    redirect("/admin/dashboard");
  }

  const token = await createUserSessionToken(sessionSecret);
  const now = new Date();
  const endOfMonth = new Date(
    now.getFullYear(),
    now.getMonth() + 1,
    0,
    23,
    59,
    59,
  );
  cookieStore.set(ADMIN_SESSION_COOKIE, token, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    expires: endOfMonth,
  });
  redirect("/activities");
}
