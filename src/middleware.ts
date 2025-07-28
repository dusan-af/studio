
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// This middleware is currently not in use.
// Auth logic is handled client-side in AuthContext.tsx
export function middleware(request: NextRequest) {
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
}
