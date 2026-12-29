import { NextRequest, NextResponse } from 'next/server'
import { verifyToken, getTokenFromRequest, signToken, type TokenInput } from './auth'

// Papéis
// OWNER = dono do petshop (ADMIN é o nome legado e vale como dono)
// RECEPTION, GROOMER (banho e tosa), VET, DRIVER (motorista do Táxi Dog)
// SUPERADMIN = você, dono da plataforma (sem petshop)
export const OWNER_ROLES = ['OWNER', 'ADMIN']
export const STAFF_ROLES = ['OWNER', 'ADMIN', 'RECEPTION', 'GROOMER', 'VET', 'DRIVER']
export const MANAGER_ROLES = ['OWNER', 'ADMIN', 'RECEPTION']
export const PLATFORM_ROLES = ['SUPERADMIN']

export type AuthUser = { sub: string; email: string; name: string; role: string; tenantId: string | null }

export async function requireAuth(req: NextRequest): Promise<AuthUser | null> {
  const token = getTokenFromRequest(req)
  if (!token) return null
  const p = await verifyToken(token)
  if (!p) return null
  return { sub: p.sub, email: p.email, name: p.name, role: p.role, tenantId: p.tenantId ?? null }
}

export function badRequest(message: string) {
  return NextResponse.json({ error: message }, { status: 400 })
}

export function notFound(message = 'Not found') {
  return NextResponse.json({ error: message }, { status: 404 })
}

export function serverError(message = 'Internal server error') {
  return NextResponse.json({ error: message }, { status: 500 })
}

export function forbidden(message = 'Forbidden') {
  return NextResponse.json({ error: message }, { status: 403 })
}

export async function withAuth<T>(req: NextRequest, handler: (user: AuthUser) => Promise<T>): Promise<T> {
  const user = await requireAuth(req)
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) as unknown as T
  }
  return handler(user)
}

export async function withAuthRole<T>(req: NextRequest, roles: string[], handler: (user: AuthUser) => Promise<T>): Promise<T> {
  const user = await requireAuth(req)
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) as unknown as T
  }
  if (!roles.includes(user.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 }) as unknown as T
  }
  return handler(user)
}

// Rotas de dados de petshop: exige login com petshop e entrega o tenantId para filtrar TODAS as consultas.
export async function withTenant<T>(
  req: NextRequest,
  roles: string[] | null,
  handler: (user: AuthUser & { tenantId: string }) => Promise<T>
): Promise<T> {
  const user = await requireAuth(req)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) as unknown as T
  if (!user.tenantId) return NextResponse.json({ error: 'Conta sem petshop' }, { status: 403 }) as unknown as T
  if (roles && !roles.includes(user.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 }) as unknown as T
  }
  return handler(user as AuthUser & { tenantId: string })
}

// Cria a resposta com o cookie de sessão
export async function sessionResponse(body: unknown, payload: TokenInput, status = 200, maxAgeSec = 60 * 60 * 8) {
  const token = await signToken(payload)
  const res = NextResponse.json(body, { status })
  res.cookies.set('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: maxAgeSec,
    path: '/',
  })
  return res
}

// Para onde cada papel vai depois de entrar
export function homeFor(role: string): string {
  if (role === 'SUPERADMIN') return '/plataforma'
  if (role === 'CLIENT') return '/cliente'
  if (role === 'OWNER' || role === 'ADMIN') return '/painel'
  if (role === 'RECEPTION') return '/admin'
  if (role === 'DRIVER') return '/motorista'
  return '/staff'
}
