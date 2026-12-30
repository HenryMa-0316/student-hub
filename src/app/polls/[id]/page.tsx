import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import {
  createVoterHash,
  POLL_SESSION_COOKIE,
} from "@/lib/poll-session";
import { PollDetail } from "./PollDetail";

export default async function PollPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const poll = await prisma.poll.findUnique({
    where: { id },
    include: {
      options: {
        orderBy: { id: "asc" },
        include: {
          _count: { select: { votes: true } },
        },
      },
    },
  });

  if (!poll) {
    notFound();
  }

  const cookieStore = await cookies();
  const sessionId = cookieStore.get(POLL_SESSION_COOKIE)?.value;
  let selectedOptionId: string | null = null;
  if (sessionId && process.env.SESSION_SECRET) {
    const voterHash = createVoterHash(
      sessionId,
      process.env.SESSION_SECRET,
    );
    const existingVote = await prisma.vote.findUnique({
      where: {
        pollId_voterHash: {
          pollId: poll.id,
          voterHash,
        },
      },
      select: { optionId: true },
    });
    selectedOptionId = existingVote?.optionId ?? null;
  }

  const optionIds = poll.options.map((option) => option.id);
  const comments = await prisma.comment.findMany({
    where: {
      targetType: "poll_option",
      targetId: { in: optionIds },
    },
    orderBy: { createdAt: "asc" },
  });

  const grouped: Record<
    string,
    Array<{ id: string; content: string; createdAt: string }>
  > = Object.fromEntries(optionIds.map((optionId) => [optionId, []]));

  for (const comment of comments) {
    grouped[comment.targetId].push({
      id: comment.id,
      content: comment.content,
      createdAt: comment.createdAt.toISOString(),
    });
  }

  return (
    <PollDetail
      pollId={poll.id}
      questionZh={poll.questionZh}
      questionEn={poll.questionEn}
      school={poll.school}
      options={poll.options.map((option) => ({
        id: option.id,
        textZh: option.textZh,
        textEn: option.textEn,
        voteCount: option._count.votes,
      }))}
      comments={grouped}
      initialSelectedOptionId={selectedOptionId}
    />
  );
}
