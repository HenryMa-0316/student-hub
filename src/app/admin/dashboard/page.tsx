import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  ADMIN_SESSION_COOKIE,
  verifyAdminSessionToken,
} from "@/lib/admin-auth";
import { createActivity, createPoll } from "./actions";

const fieldClassName =
  "mt-2 w-full rounded-lg border border-zinc-300 px-3 py-2 text-zinc-950 outline-none focus:border-zinc-900";

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{
    created?: string;
    error?: string;
    pollError?: string;
  }>;
}) {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  const authenticated = await verifyAdminSessionToken(
    token,
    process.env.SESSION_SECRET ?? "",
  );

  if (!authenticated) {
    redirect("/admin/login");
  }

  const { created, error, pollError } = await searchParams;

  return (
    <main className="mx-auto max-w-3xl px-5 py-8 sm:px-8 sm:py-12">
      <h1 className="text-3xl font-bold text-zinc-950">Admin Dashboard</h1>

      {created === "1" && (
        <p className="mt-4 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">
          Activity created successfully.
        </p>
      )}
      {error && (
        <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          Please complete all fields and enter a valid date.
        </p>
      )}

      <form
        action={createActivity}
        className="mt-6 grid gap-5 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8"
      >
        <div>
          <label htmlFor="titleZh" className="text-sm font-medium text-zinc-700">
            titleZh
          </label>
          <input id="titleZh" name="titleZh" required className={fieldClassName} />
        </div>
        <div>
          <label htmlFor="titleEn" className="text-sm font-medium text-zinc-700">
            titleEn
          </label>
          <input id="titleEn" name="titleEn" required className={fieldClassName} />
        </div>
        <div>
          <label htmlFor="date" className="text-sm font-medium text-zinc-700">
            date
          </label>
          <input
            id="date"
            name="date"
            type="datetime-local"
            required
            className={fieldClassName}
          />
        </div>
        <div>
          <label htmlFor="location" className="text-sm font-medium text-zinc-700">
            location
          </label>
          <input id="location" name="location" required className={fieldClassName} />
        </div>
        <div>
          <label htmlFor="school" className="text-sm font-medium text-zinc-700">
            school
          </label>
          <input id="school" name="school" required className={fieldClassName} />
        </div>
        <div>
          <label htmlFor="contentZh" className="text-sm font-medium text-zinc-700">
            contentZh
          </label>
          <textarea
            id="contentZh"
            name="contentZh"
            required
            rows={6}
            className={fieldClassName}
          />
        </div>
        <div>
          <label htmlFor="contentEn" className="text-sm font-medium text-zinc-700">
            contentEn
          </label>
          <textarea
            id="contentEn"
            name="contentEn"
            required
            rows={6}
            className={fieldClassName}
          />
        </div>
        <div>
          <label htmlFor="status" className="text-sm font-medium text-zinc-700">
            status
          </label>
          <select
            id="status"
            name="status"
            required
            defaultValue="upcoming"
            className={fieldClassName}
          >
            <option value="upcoming">upcoming</option>
            <option value="archived">archived</option>
          </select>
        </div>
        <button
          type="submit"
          className="rounded-lg bg-zinc-950 px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-800"
        >
          Create Activity
        </button>
      </form>

      <section className="mt-10">
        <h2 className="text-2xl font-bold text-zinc-950">Create Poll</h2>

        {pollError && (
          <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            Please complete the poll and both options.
          </p>
        )}

        <form
          action={createPoll}
          className="mt-6 grid gap-5 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8"
        >
          <div>
            <label htmlFor="questionZh" className="text-sm font-medium text-zinc-700">
              questionZh
            </label>
            <input id="questionZh" name="questionZh" required className={fieldClassName} />
          </div>
          <div>
            <label htmlFor="questionEn" className="text-sm font-medium text-zinc-700">
              questionEn
            </label>
            <input id="questionEn" name="questionEn" required className={fieldClassName} />
          </div>
          <div>
            <label htmlFor="pollSchool" className="text-sm font-medium text-zinc-700">
              school
            </label>
            <input id="pollSchool" name="school" required className={fieldClassName} />
          </div>

          {[1, 2].map((optionNumber) => (
            <fieldset
              key={optionNumber}
              className="grid gap-4 rounded-xl border border-zinc-200 p-4"
            >
              <legend className="px-1 text-sm font-semibold text-zinc-700">
                Option {optionNumber}
              </legend>
              <div>
                <label
                  htmlFor={`option${optionNumber}TextZh`}
                  className="text-sm font-medium text-zinc-700"
                >
                  textZh
                </label>
                <input
                  id={`option${optionNumber}TextZh`}
                  name={`option${optionNumber}TextZh`}
                  required
                  className={fieldClassName}
                />
              </div>
              <div>
                <label
                  htmlFor={`option${optionNumber}TextEn`}
                  className="text-sm font-medium text-zinc-700"
                >
                  textEn
                </label>
                <input
                  id={`option${optionNumber}TextEn`}
                  name={`option${optionNumber}TextEn`}
                  required
                  className={fieldClassName}
                />
              </div>
            </fieldset>
          ))}

          <button
            type="submit"
            className="rounded-lg bg-zinc-950 px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-800"
          >
            Create Poll
          </button>
        </form>
      </section>
    </main>
  );
}
