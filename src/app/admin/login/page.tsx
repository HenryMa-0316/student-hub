import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { login, requireAdminSession } from "./actions";
import { ADMIN_SESSION_COOKIE } from "@/lib/admin-auth";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const cookieStore = await cookies();
  if (cookieStore.get(ADMIN_SESSION_COOKIE)?.value) {
    if (await requireAdminSession()) {
      redirect("/admin/dashboard");
    }
  }

  const { error } = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-50 px-5">
      <form
        action={login}
        className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm"
      >
        <h1 className="text-2xl font-bold text-zinc-950">Admin Login</h1>
        {error === "invalid" && (
          <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            Incorrect password.
          </p>
        )}
        <label
          htmlFor="password"
          className="mt-6 block text-sm font-medium text-zinc-700"
        >
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          className="mt-2 w-full rounded-lg border border-zinc-300 px-3 py-2 text-zinc-950 outline-none focus:border-zinc-900"
        />
        <button
          type="submit"
          className="mt-4 w-full rounded-lg bg-zinc-950 px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-800"
        >
          Login
        </button>
      </form>
    </main>
  );
}
