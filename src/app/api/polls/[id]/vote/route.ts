import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  createPollSessionId,
  createVoterHash,
  POLL_SESSION_COOKIE,
  POLL_SESSION_MAX_AGE,
} from "@/lib/poll-session";
import { isVoteRequestAllowed } from "@/lib/request-limits";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: pollId } = await params;
  const secret = process.env.SESSION_SECRET ?? "";
  if (!secret) {
    return Response.json(
      { error: "SESSION_SECRET is not configured" },
      { status: 500 },
    );
  }

  const cookieStore = await cookies();
  let sessionId = cookieStore.get(POLL_SESSION_COOKIE)?.value;
  if (!sessionId) {
    sessionId = createPollSessionId();
  }

  const voterHash = createVoterHash(sessionId, secret);
  if (!isVoteRequestAllowed(`${pollId}:${voterHash}`)) {
    return Response.json(
      { error: "Too many vote requests. Please try again later." },
      { status: 429 },
    );
  }

  let body: { optionId?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body.optionId) {
    return Response.json({ error: "optionId is required" }, { status: 400 });
  }

  const option = await prisma.pollOption.findFirst({
    where: {
      id: body.optionId,
      pollId,
    },
  });
  if (!option) {
    return Response.json({ error: "Invalid option" }, { status: 400 });
  }

  await prisma.vote.upsert({
    where: {
      pollId_voterHash: {
        pollId,
        voterHash,
      },
    },
    create: {
      pollId,
      optionId: body.optionId,
      voterHash,
    },
    update: {
      optionId: body.optionId,
    },
  });

  const counts = await prisma.vote.groupBy({
    by: ["optionId"],
    where: { pollId },
    _count: { _all: true },
  });

  const cookieResponse = NextResponse.json(
    {
      counts: Object.fromEntries(
        counts.map((count) => [count.optionId, count._count._all]),
      ),
      selectedOptionId: body.optionId,
    },
    { status: 200 },
  );

  cookieResponse.cookies.set(POLL_SESSION_COOKIE, sessionId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: POLL_SESSION_MAX_AGE,
  });

  revalidatePath(`/polls/${pollId}`);
  return cookieResponse;
}
