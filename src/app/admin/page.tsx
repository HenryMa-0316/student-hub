import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  ADMIN_SESSION_COOKIE,
  verifySessionToken,
} from "@/lib/admin-auth";

export default async function AdminPage() {
  const cookieStore = await cookies();
  const role = await verifySessionToken(
    cookieStore.get(ADMIN_SESSION_COOKIE)?.value,
    process.env.SESSION_SECRET ?? "",
  );

  if (role === "admin") {
    redirect("/admin/dashboard");
  }

  redirect("/enter");
}
