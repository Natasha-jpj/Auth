import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { decrypt } from './src/lib/auth';

const protectedRoutes = ['/dashboard'];
const publicRoutes = ['/login', '/register'];

export default async function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;
  const isProtectedRoute = protectedRoutes.includes(path);
  const isPublicRoute = publicRoutes.includes(path);

  // Use req.cookies instead of cookies() in middleware
  const token = req.cookies.get('token')?.value;

  if (isProtectedRoute && !token) {
    return NextResponse.redirect(new URL('/login', req.nextUrl));
  }

  if (token) {
    try {
      await decrypt(token);
      
      if (isPublicRoute) {
        return NextResponse.redirect(new URL('/dashboard', req.nextUrl));
      }
    } catch (error) {
      if (isProtectedRoute) {
        return NextResponse.redirect(new URL('/login', req.nextUrl));
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|.*\\.png$).*)'],
};