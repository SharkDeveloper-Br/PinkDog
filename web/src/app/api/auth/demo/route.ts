import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { signToken } from '@/lib/auth'
import { DEMO_ACCOUNTS, DEMO_LOGIN_ENABLED, DEMO_TENANT_SLUG, type DemoRole } from '@/lib/config'
import { ensureDemoDay } from '@/lib/demoDay'

// Login automático nas contas de demonstração da Pink Dog (clínica fictícia).
// Desligue em produção real com DEMO_LOGIN=off.

export async function POST(req: NextRequest) {
  if (!DEMO_LOGIN_ENABLED) return NextResponse.json({ error: 'Demo desativada' }, { status: 404 })

  const body = await req.json().catch(() => ({}))
  const as = body?.as as DemoRole
  const acc = DEMO_ACCOUNTS[as]
  if (!acc) return NextResponse.json({ error: 'Perfil de demo inválido' }, { status: 400 })

  // Só contas que pertencem ao petshop de demonstração
  const demo = await prisma.tenant.findUnique({ where: { slug: DEMO_TENANT_SLUG } })
  if (!demo?.isDemo) return NextResponse.json({ error: 'Demo indisponível' }, { status: 503 })

  // Agenda de exemplo no dia de hoje. Se falhar, a demo ainda abre.
  await ensureDemoDay(demo.id, DEMO_ACCOUNTS.tutor.email).catch((e) => console.error('ensureDemoDay error:', e))

  let payload: { sub: string; email: string; name: string; role: string; tenantId: string | null } | null = null
  if (acc.kind === 'client') {
    const c = await prisma.client.findFirst({ where: { email: acc.email, tenantId: demo.id } })
    if (c) payload = { sub: c.id, email: c.email || c.phone, name: c.name, role: 'CLIENT', tenantId: demo.id }
  } else {
    const u = await prisma.user.findUnique({ where: { email: acc.email } })
    if (u && u.isActive && u.tenantId === demo.id) payload = { sub: u.id, email: u.email, name: u.name, role: u.role, tenantId: demo.id }
  }
  if (!payload) return NextResponse.json({ error: 'Conta de demo não encontrada. Rode o seed.' }, { status: 503 })

  const token = await signToken(payload)
  const res = NextResponse.json({ ok: true, redirect: acc.redirect })
  res.cookies.set('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 60 * 60 * 2,
    path: '/',
  })
  return res
}
