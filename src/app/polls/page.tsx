import { prisma } from "@/lib/prisma";
import { PollList } from "./PollList";

export const dynamic = "force-dynamic";

export default async function PollsPage() {
  const polls = await prisma.poll.findMany({
    where: { isActive: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="mx-auto max-w-5xl px-5 py-8 sm:px-8 sm:py-12">
      <h1 className="mb-6 text-2xl font-bold text-zinc-950">Polls</h1>
      {polls.length === 0 ? (
        <p className="rounded-2xl border border-zinc-200 bg-white p-6 text-zinc-600">
          No active polls.
        </p>
      ) : (
        <PollList polls={polls} />
      )}
    </main>
  );
}
