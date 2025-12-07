import { NextResponse } from "next/server";
import { verifyJwt } from "./lib/auth";

export async function middleware(request) {
  const protectedPaths = [
    "/deputy",
    "/directorate",
    "/employ",
    "/headoffice",
    "/admin",
  ];

  const { pathname } = request.nextUrl;


  const isProtected = protectedPaths.some((p) =>
    pathname.toLowerCase().startsWith(p)
  );
  if (!isProtected) return NextResponse.next();

  
  const authHeader = request.headers.get("authorization") || "";
  const bearerToken = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7)
    : null;

  const cookieToken = request.cookies.get("auth")?.value;

  const token = bearerToken || cookieToken;


  if (!token) {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    return NextResponse.redirect(url);
  }

  try {
    const payload = await verifyJwt(token);

    if (!payload) {
      
      const url = request.nextUrl.clone();
      url.pathname = "/";
      return NextResponse.redirect(url);
    }


    return NextResponse.next();
  } catch (err) {
    // If JWT verification throws → redirect to login
    const url = request.nextUrl.clone();
    url.pathname = "/";
    return NextResponse.redirect(url);
  }
}

export const config = {
  matcher: [
    "/deputy/:path*",
    "/employ/:path*",
    "/directorate/:path*",
    "/headoffice/:path*",
    "/admin/:path*",
  ],
};
