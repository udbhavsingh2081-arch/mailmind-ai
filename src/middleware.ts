import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  // Allow all routes without mandatory login redirect
  return NextResponse.next()
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/compose/:path*',
    '/inbox/:path*',
    '/workflows/:path*',
    '/analytics/:path*',
    '/settings/:path*',
    '/assistant/:path*',
  ],
}
