import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { verifyToken } from './lib/auth'
import { homeFor } from './lib/api-utils'

// Páginas e APIs abertas. '/' casa só exato; os outros casam exato ou com subcaminho.
// /api/leads: POST público; GET/PATCH checam papel dentro da rota.
const PUBLIC_PATHS = [
  '/', '/demo', '/login', '/cadastro', '/comecar', '/convite', '/para-clinicas',
  '/api/auth/login', '/api/auth/register', '/api/auth/demo', '/api/auth/logout',
  '/api/leads', '/api/signup', '/api/invites',
]

// Quem pode abrir cada área (o resto volta para a "casa" do próprio papel)
const PAGE_ROLES: { prefix: string; roles: string[] }[] = [
  { prefix: '/plataforma', roles: ['SUPERADMIN'] },
  { prefix: '/painel', roles: ['OWNER', 'ADMIN'] },
  { prefix: '/admin', roles: ['OWNER', 'ADMIN', 'RECEPTION'] },
  { prefix: '/motorista', roles: ['OWNER', 'ADMIN', 'RECEPTION', 'DRIVER'] },
  { prefix: '/staff', roles: ['OWNER', 'ADMIN', 'RECEPTION', 'GROOMER', 'VET'] },
  { prefix: '/cliente', roles: ['CLIENT'] },
]

const matches = (pathname: string, p: string) => (p === '/' ? pathname === '/' : pathname === p || pathname.startsWith(p + '/'))

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  // endereço antigo da página do dono
  if (pathname === '/para-clinicas') return NextResponse.redirect(new URL('/', req.url))

  if (PUBLIC_PATHS.some((p) => matches(pathname, p))) return NextResponse.next()

  if (pathname.startsWith('/_next') || pathname.startsWith('/assets') || pathname.includes('.')) {
    return NextResponse.next()
  }

  const token = req.cookies.get('token')?.value

  if (pathname.startsWith('/api/')) {
    const payload = token ? await verifyToken(token) : null
    if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    return NextResponse.next()
  }

  const payload = token ? await verifyToken(token) : null
  if (!payload) return NextResponse.redirect(new URL('/login', req.url))

  const rule = PAGE_ROLES.find((r) => matches(pathname, r.prefix))
  if (rule && !rule.roles.includes(payload.role)) {
    return NextResponse.redirect(new URL(homeFor(payload.role), req.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|assets).*)'],
}
