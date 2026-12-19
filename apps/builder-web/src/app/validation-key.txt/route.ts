import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const key = (process.env.PI_VALIDATION_KEY ?? "").trim();
  if (!key) {
    return new NextResponse("Not found", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  return new NextResponse(`${key}\n`, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=300",
    },
  });
}
