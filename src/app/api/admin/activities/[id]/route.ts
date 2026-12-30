import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import {
  ADMIN_SESSION_COOKIE,
  verifySessionToken,
} from "@/lib/admin-auth";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const cookieStore = await cookies();
  const role = await verifySessionToken(
    cookieStore.get(ADMIN_SESSION_COOKIE)?.value,
    process.env.SESSION_SECRET ?? "",
  );
  if (role !== "admin") {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  await prisma.$transaction([
    prisma.comment.deleteMany({
      where: { targetType: "activity", targetId: id },
    }),
    prisma.photo.deleteMany({
      where: { activityId: id },
    }),
    prisma.activity.delete({
      where: { id },
    }),
  ]);

  revalidatePath("/activities");
  return Response.json({ success: true });
}
