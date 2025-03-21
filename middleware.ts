import { NextResponse } from "next/server";
import { auth } from "./app/auth";

export async function middleware(request: Request) {
  const session = await auth();

  // Check if the user is logged in
  if (!session) {
    // Redirect to the login page if not authenticated
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", request.url);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

// Add the paths that should be protected here
export const config = {
  // Protected routes pattern - customize as needed
  matcher: [
    // For example, protect dashboard and profile pages:
    "/dashboard/:path*",
    "/profile/:path*",
    // Add other protected routes as needed
  ],
};
