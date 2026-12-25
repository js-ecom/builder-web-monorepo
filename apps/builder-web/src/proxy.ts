import { NextResponse } from "next/server";
import type { NextFetchEvent, NextRequest } from "next/server";

export function proxy(req: NextRequest, event: NextFetchEvent) {
  if (req.nextUrl.pathname === "/validation-key.txt") {
    return NextResponse.next();
  }

  void event;
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|validation-key\\.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};