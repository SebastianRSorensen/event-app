import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import createIntlMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";
import { NextRequest, NextResponse } from "next/server";

// Create the next-intl middleware
const intlMiddleware = createIntlMiddleware(routing);

// Routes that require authentication
const isProtectedRoute = createRouteMatcher([
  "/:locale/dashboard(.*)",
  "/:locale/events(.*)",
  "/api/events(.*)",
]);

// Routes that should skip i18n handling (API routes, static files)
const isApiRoute = createRouteMatcher(["/api(.*)"]);

export default clerkMiddleware(async (auth, req: NextRequest) => {
  // Skip i18n for API routes
  if (isApiRoute(req)) {
    if (isProtectedRoute(req)) {
      await auth.protect();
    }
    return NextResponse.next();
  }

  // Handle i18n routing for all other routes
  const response = intlMiddleware(req);

  // Check if protected after i18n rewrite
  if (isProtectedRoute(req)) {
    await auth.protect();
  }

  return response;
});

export const config = {
  // Match all pathnames except Next.js internals and static files
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
