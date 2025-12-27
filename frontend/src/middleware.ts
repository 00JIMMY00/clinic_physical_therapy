import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
    const path = request.nextUrl.pathname;

    // Define public paths that don't require authentication
    const isPublicPath = path === '/login' || path === '/register' || path === '/';

    // Get token from cookies or check localStorage (we'll use a custom header approach)
    // Since middleware runs on the server, we can't access localStorage
    // We'll check for the access token in cookies or just redirect based on path
    const token = request.cookies.get('access_token')?.value || '';

    // If the user is on a public path and has a token, redirect to dashboard
    if (isPublicPath && token && path !== '/') {
        return NextResponse.redirect(new URL('/dashboard', request.url));
    }

    // If the user is on a protected path (dashboard) and doesn't have a token, redirect to login
    if (path.startsWith('/dashboard') && !token) {
        // We can't rely solely on cookies since we're using localStorage
        // So we'll let the client-side handle this check
        // This is a basic check - the real protection happens client-side
        return NextResponse.next();
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api (API routes)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         */
        '/((?!api|_next/static|_next/image|favicon.ico).*)',
    ],
};
