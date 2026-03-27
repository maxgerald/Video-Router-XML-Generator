import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Optional: set `DISABLE_LEGACY_ROUTES=true` to redirect `/map` and `/review` to `/` (E6 / T6.15).
 * Canonical UX remains the single-page app at `/`.
 */
export function middleware(request: NextRequest) {
  if (process.env.DISABLE_LEGACY_ROUTES === 'true') {
    const path = request.nextUrl.pathname;
    if (path === '/map' || path === '/review') {
      return NextResponse.redirect(new URL('/', request.url));
    }
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/map', '/review'],
};
