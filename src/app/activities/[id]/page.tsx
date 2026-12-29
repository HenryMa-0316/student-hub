import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ActivityDetail } from "./ActivityDetail";

export default async function ActivityPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const activity = await prisma.activity.findUnique({
    where: { id },
  });

  if (!activity) {
    notFound();
  }

  return <ActivityDetail activity={activity} />;
}
