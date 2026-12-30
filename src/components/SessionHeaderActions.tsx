import { cookies } from "next/headers";
import { logout } from "@/app/logout/actions";
import {
  ADMIN_SESSION_COOKIE,
  verifySessionToken,
} from "@/lib/admin-auth";

export async function SessionHeaderActions() {
  const cookieStore = await cookies();
  const role = await verifySessionToken(
    cookieStore.get(ADMIN_SESSION_COOKIE)?.value,
    process.env.SESSION_SECRET ?? "",
  );

  return (
    <div className="flex items-center gap-2">
      {role === "admin" && (
        <a
          href="/admin/dashboard"
          className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
        >
          Edit
        </a>
      )}
      {role && (
        <form action={logout}>
          <button
            type="submit"
            className="rounded-lg px-3 py-1.5 text-sm font-medium text-zinc-600 hover:bg-zinc-100"
          >
            Logout
          </button>
        </form>
      )}
      {!role && (
        <a
          href="/enter"
          className="rounded-lg px-3 py-1.5 text-sm font-medium text-zinc-600 hover:bg-zinc-100"
        >
          Enter
        </a>
      )}
    </div>
  );
}
