import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { auth } from './lib/firebase/firebase';

export async function middleware(request: NextRequest) {
  const sessionCookie = request.cookies.get('sessionToken');
  const sessionToken = sessionCookie?.value;
  const { pathname } = request.nextUrl;

  const isAuthPage = pathname === '/';
  
  if (!sessionToken) {
    if (isAuthPage) {
      return NextResponse.next();
    }
    return NextResponse.redirect(new URL('/', request.url));
  }

  if (isAuthPage) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
}
