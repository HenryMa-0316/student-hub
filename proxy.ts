import { NextRequest, NextResponse } from "next/server";
import { verifySessionToken } from "@/lib/admin-auth";

export async function proxy(request: NextRequest) {
  const token = request.cookies.get("admin_session")?.value;
  const role = await verifySessionToken(
    token,
    process.env.SESSION_SECRET ?? "",
  );

  if (role !== "admin") {
    if (request.nextUrl.pathname.startsWith("/api/admin/")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (request.nextUrl.pathname === "/admin") {
      return NextResponse.redirect(new URL("/enter", request.url));
    }

    return NextResponse.redirect(new URL("/enter", request.url));
  }

  if (request.nextUrl.pathname === "/admin") {
    return NextResponse.redirect(new URL("/admin/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/dashboard/:path*", "/api/admin/:path*"],
};
