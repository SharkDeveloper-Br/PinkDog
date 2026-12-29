import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { comparePassword } from '@/lib/auth'
import { loginSchema } from '@/lib/schemas'
import { badRequest, serverError, sessionResponse, homeFor } from '@/lib/api-utils'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const parsed = loginSchema.safeParse(body)
    if (!parsed.success) {
      return badRequest(parsed.error.issues.map((i: { message: string }) => i.message).join(', '))
    }
    const { email, password } = parsed.data

    // 1. Equipe, dono ou plataforma (User)
    const user = await prisma.user.findUnique({ where: { email }, include: { tenant: true } })
    if (user) {
      if (!user.isActive || !comparePassword(password, user.password)) {
        return NextResponse.json({ error: 'E-mail ou senha incorretos' }, { status: 401 })
      }
      if (user.tenant?.status === 'SUSPENDED') {
        return NextResponse.json({ error: 'Este petshop está com o acesso suspenso. Fale com o suporte.' }, { status: 403 })
      }
      return sessionResponse(
        { id: user.id, email: user.email, name: user.name, role: user.role, redirect: homeFor(user.role) },
        { sub: user.id, email: user.email, name: user.name, role: user.role, tenantId: user.tenantId }
      )
    }

    // 2. Tutor (Client) por e-mail ou telefone
    // shortcut: busca o primeiro tutor com esse e-mail/telefone em qualquer petshop. Quando houver página de login por petshop, filtrar pelo petshop.
    const client = await prisma.client.findFirst({ where: { OR: [{ email }, { phone: email }] } })
    if (client && client.password && comparePassword(password, client.password)) {
      return sessionResponse(
        { id: client.id, email: client.email, phone: client.phone, name: client.name, role: 'CLIENT', redirect: homeFor('CLIENT') },
        { sub: client.id, email: client.email || client.phone, name: client.name, role: 'CLIENT', tenantId: client.tenantId }
      )
    }

    return NextResponse.json({ error: 'E-mail ou senha incorretos' }, { status: 401 })
  } catch (error) {
    console.error('Login error:', error)
    return serverError()
  }
}
