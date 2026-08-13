import { auth } from "@/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const path = req.nextUrl.pathname;
  const protectedGame =
    path.startsWith("/games/chaos") || path.startsWith("/games/whois");
  if (protectedGame && !req.auth) {
    const login = new URL("/login", req.nextUrl.origin);
    login.searchParams.set("callbackUrl", path);
    return NextResponse.redirect(login);
  }
  return NextResponse.next();
});

export const config = {
  matcher: ["/games/chaos/:path*", "/games/whois/:path*"],
};
