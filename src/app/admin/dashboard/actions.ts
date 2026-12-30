"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ActivityStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  ADMIN_SESSION_COOKIE,
  verifyAdminSessionToken,
} from "@/lib/admin-auth";

async function isAdminAuthenticated() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  return verifyAdminSessionToken(token, process.env.SESSION_SECRET ?? "");
}

export async function createActivity(formData: FormData) {
  if (!(await isAdminAuthenticated())) {
    redirect("/admin/login");
  }

  const titleZh = String(formData.get("titleZh") ?? "").trim();
  const titleEn = String(formData.get("titleEn") ?? "").trim();
  const dateValue = String(formData.get("date") ?? "").trim();
  const location = String(formData.get("location") ?? "").trim();
  const school = String(formData.get("school") ?? "").trim();
  const contentZh = String(formData.get("contentZh") ?? "").trim();
  const contentEn = String(formData.get("contentEn") ?? "").trim();
  const statusValue = String(formData.get("status") ?? "");

  if (
    !titleZh ||
    !titleEn ||
    !dateValue ||
    !location ||
    !school ||
    !contentZh ||
    !contentEn ||
    (statusValue !== "upcoming" && statusValue !== "archived")
  ) {
    redirect("/admin/dashboard?error=missing");
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateValue)) {
    redirect("/admin/dashboard?error=date");
  }

  const date = new Date(`${dateValue}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime())) {
    redirect("/admin/dashboard?error=date");
  }

  await prisma.activity.create({
    data: {
      titleZh,
      titleEn,
      date,
      location,
      school,
      contentZh,
      contentEn,
      status: statusValue as ActivityStatus,
    },
  });

  revalidatePath("/activities");
  redirect("/admin/dashboard?created=1");
}

export async function createPoll(formData: FormData) {
  if (!(await isAdminAuthenticated())) {
    redirect("/admin/login");
  }

  const questionZh = String(formData.get("questionZh") ?? "").trim();
  const questionEn = String(formData.get("questionEn") ?? "").trim();
  const school = String(formData.get("school") ?? "").trim();
  const optionTextZh = [
    String(formData.get("option1TextZh") ?? "").trim(),
    String(formData.get("option2TextZh") ?? "").trim(),
  ];
  const optionTextEn = [
    String(formData.get("option1TextEn") ?? "").trim(),
    String(formData.get("option2TextEn") ?? "").trim(),
  ];

  if (
    !questionZh ||
    !questionEn ||
    !school ||
    optionTextZh.some((text) => !text) ||
    optionTextEn.some((text) => !text)
  ) {
    redirect("/admin/dashboard?pollError=missing");
  }

  await prisma.poll.create({
    data: {
      questionZh,
      questionEn,
      school,
      isActive: true,
      options: {
        create: optionTextZh.map((textZh, index) => ({
          textZh,
          textEn: optionTextEn[index],
        })),
      },
    },
  });

  revalidatePath("/polls");
  redirect("/admin/dashboard");
}

export async function deleteActivity(formData: FormData) {
  if (!(await isAdminAuthenticated())) {
    redirect("/enter");
  }

  const activityId = String(formData.get("activityId") ?? "");
  if (!activityId) {
    redirect("/admin/dashboard");
  }

  await prisma.$transaction([
    prisma.comment.deleteMany({
      where: {
        targetType: "activity",
        targetId: activityId,
      },
    }),
    prisma.photo.deleteMany({
      where: { activityId },
    }),
    prisma.activity.delete({
      where: { id: activityId },
    }),
  ]);

  revalidatePath("/activities");
  redirect("/admin/dashboard");
}

export async function closePoll(formData: FormData) {
  if (!(await isAdminAuthenticated())) {
    redirect("/enter");
  }

  const pollId = String(formData.get("pollId") ?? "");
  if (!pollId) {
    redirect("/admin/dashboard");
  }

  await prisma.poll.update({
    where: { id: pollId },
    data: { isActive: false },
  });

  revalidatePath("/polls");
  redirect("/admin/dashboard");
}

export async function deleteComment(formData: FormData) {
  if (!(await isAdminAuthenticated())) {
    redirect("/enter");
  }

  const commentId = String(formData.get("commentId") ?? "");
  if (!commentId) {
    redirect("/admin/dashboard");
  }

  await prisma.comment.delete({
    where: { id: commentId },
  });

  revalidatePath("/polls");
  redirect("/admin/dashboard");
}
