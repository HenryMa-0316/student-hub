import { prisma } from "@/lib/prisma";
import { ActivityList } from "./ActivityList";

export const dynamic = "force-dynamic";

export default async function ActivitiesPage() {
  const activities = await prisma.activity.findMany({
    where: { status: "upcoming" },
    orderBy: { date: "asc" },
  });

  return (
    <main className="mx-auto max-w-5xl px-5 py-8 sm:px-8 sm:py-12">
      <h1 className="mb-6 text-2xl font-bold text-zinc-950">
        Upcoming Activities
      </h1>
      {activities.length === 0 ? (
        <p className="rounded-2xl border border-zinc-200 bg-white p-6 text-zinc-600">
          No upcoming activities.
        </p>
      ) : (
        <ActivityList activities={activities} />
      )}
    </main>
  );
}
