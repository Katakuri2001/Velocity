import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { SESSION_COOKIE, verifySessionToken } from '@/lib/session-token'

const ADMIN_ROUTE_PREFIX = '/admin'

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  if (!pathname.startsWith(ADMIN_ROUTE_PREFIX)) return NextResponse.next()

  const token = request.cookies.get(SESSION_COOKIE)?.value
  if (!token) return NextResponse.redirect(new URL('/login', request.url))

  const payload = await verifySessionToken(token)
  if (!payload || payload.role !== 'admin') {
    return NextResponse.redirect(new URL('/', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*'],
}
