import { NextRequest, NextResponse } from "next/server";

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};

export function proxy(req: NextRequest) {
  const url = req.nextUrl.clone();
  const hostname = req.headers.get("host") || "";

  // Extract subdomain (e.g., "apex-chrono.pinet.com" or "apex-chrono.localhost:3000")
  const rootDomains = ["localhost:3000", "pinet.com", "yourstudio.com"];
  const isRootDomain = rootDomains.some((domain) => hostname === domain);

  if (!isRootDomain && !url.pathname.startsWith("/sites")) {
    const subdomain = hostname.split(".")[0];
    if (subdomain && subdomain !== "www" && subdomain !== "app") {
      url.pathname = `/sites/${subdomain}${url.pathname}`;
      return NextResponse.rewrite(url);
    }
  }

  return NextResponse.next();
}

