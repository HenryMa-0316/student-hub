import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import {
  createPollSessionId,
  createVoterHash,
  POLL_SESSION_COOKIE,
  POLL_SESSION_MAX_AGE,
} from "@/lib/poll-session";
import { isCommentRequestAllowed } from "@/lib/request-limits";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: pollId } = await params;
  const poll = await prisma.poll.findUnique({
    where: { id: pollId },
    include: { options: { select: { id: true } } },
  });

  if (!poll) {
    return Response.json({ error: "Poll not found" }, { status: 404 });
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

  return Response.json(grouped);
}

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

  const sessionKey = createVoterHash(sessionId, secret);
  if (!isCommentRequestAllowed(pollId, sessionKey)) {
    return Response.json(
      { error: "Too many comments. Please try again later." },
      { status: 429 },
    );
  }

  let body: { optionId?: string; content?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const content = typeof body.content === "string" ? body.content.trim() : "";
  if (!body.optionId) {
    return Response.json({ error: "optionId is required" }, { status: 400 });
  }
  if (!content) {
    return Response.json({ error: "Comment is required" }, { status: 400 });
  }
  if (content.length > 500) {
    return Response.json(
      { error: "Comment must be at most 500 characters" },
      { status: 400 },
    );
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

  const comment = await prisma.comment.create({
    data: {
      targetType: "poll_option",
      targetId: body.optionId,
      content,
    },
  });

  cookieStore.set(POLL_SESSION_COOKIE, sessionId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: POLL_SESSION_MAX_AGE,
  });

  revalidatePath(`/polls/${pollId}`);
  return Response.json(
    {
      id: comment.id,
      content: comment.content,
      createdAt: comment.createdAt.toISOString(),
    },
    { status: 201 },
  );
}
