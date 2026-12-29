import { ActivityStatus } from "@prisma/client";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import {
  ADMIN_SESSION_COOKIE,
  verifyAdminSessionToken,
} from "@/lib/admin-auth";

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  const authenticated = await verifyAdminSessionToken(
    token,
    process.env.SESSION_SECRET ?? "",
  );

  if (!authenticated) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: {
    titleZh?: string;
    titleEn?: string;
    date?: string;
    location?: string;
    school?: string;
    contentZh?: string;
    contentEn?: string;
    status?: string;
  };

  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const requiredValues = [
    body.titleZh,
    body.titleEn,
    body.date,
    body.location,
    body.school,
    body.contentZh,
    body.contentEn,
  ];

  if (
    requiredValues.some((value) => typeof value !== "string" || !value.trim()) ||
    (body.status !== "upcoming" && body.status !== "archived")
  ) {
    return Response.json({ error: "Invalid activity data" }, { status: 400 });
  }

  const date = new Date(body.date as string);
  if (Number.isNaN(date.getTime())) {
    return Response.json({ error: "Invalid date" }, { status: 400 });
  }

  const activity = await prisma.activity.create({
    data: {
      titleZh: body.titleZh as string,
      titleEn: body.titleEn as string,
      date,
      location: body.location as string,
      school: body.school as string,
      contentZh: body.contentZh as string,
      contentEn: body.contentEn as string,
      status: body.status as ActivityStatus,
    },
  });

  revalidatePath("/activities");
  return Response.json(activity, { status: 201 });
}
