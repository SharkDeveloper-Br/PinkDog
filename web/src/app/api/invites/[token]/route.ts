import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { hashPassword } from '@/lib/auth'
import { inviteAcceptSchema } from '@/lib/schemas'
import { serverError, sessionResponse, homeFor } from '@/lib/api-utils'

const SECTOR: Record<string, string> = { GROOMER: 'SPA', VET: 'VET', DRIVER: 'GERAL', RECEPTION: 'GERAL' }
const TITLE: Record<string, string> = { GROOMER: 'Banho e tosa', VET: 'Veterinária', DRIVER: 'Motorista do Táxi Dog', RECEPTION: 'Recepção' }

async function findValid(token: string) {
  const invite = await prisma.invite.findUnique({ where: { token }, include: { tenant: { select: { name: true, status: true } } } })
  if (!invite) return { error: 'Convite não encontrado. Peça um novo link ao dono do petshop.', status: 404 }
  if (invite.acceptedAt) return { error: 'Este convite já foi usado. Entre pelo login.', status: 410 }
  if (invite.expiresAt < new Date()) return { error: 'Este convite expirou. Peça um novo link ao dono do petshop.', status: 410 }
  if (invite.tenant.status === 'SUSPENDED') return { error: 'Este petshop está com o acesso suspenso.', status: 403 }
  return { invite }
}

// Público: mostra para quem é o convite
export async function GET(_req: NextRequest, ctx: { params: Promise<{ token: string }> }) {
  const { token } = await ctx.params
  const r = await findValid(token)
  if ('error' in r) return NextResponse.json({ error: r.error }, { status: r.status })
  return NextResponse.json({ name: r.invite.name, role: r.invite.role, roleLabel: TITLE[r.invite.role], tenantName: r.invite.tenant.name })
}

// Público: a pessoa cria a própria conta e já entra
export async function POST(req: NextRequest, ctx: { params: Promise<{ token: string }> }) {
  try {
    const { token } = await ctx.params
    const r = await findValid(token)
    if ('error' in r) return NextResponse.json({ error: r.error }, { status: r.status })
    const invite = r.invite

    const parsed = inviteAcceptSchema.safeParse(await req.json().catch(() => null))
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {}
      for (const i of parsed.error.issues) {
        const k = String(i.path[0])
        if (!fieldErrors[k]) fieldErrors[k] = i.message
      }
      return NextResponse.json({ error: 'Confira os campos', fieldErrors }, { status: 400 })
    }
    const { name, email, password } = parsed.data
    if (await prisma.user.findUnique({ where: { email }, select: { id: true } })) {
      return NextResponse.json({ error: 'Este e-mail já tem conta.', fieldErrors: { email: 'Este e-mail já tem conta. Use outro.' } }, { status: 409 })
    }

    const user = await prisma.$transaction(async (tx) => {
      // marca o convite como usado primeiro: dois cliques não criam duas contas
      const used = await tx.invite.updateMany({ where: { id: invite.id, acceptedAt: null }, data: { acceptedAt: new Date() } })
      if (used.count === 0) throw new Error('INVITE_USED')
      const user = await tx.user.create({
        data: { email, password: hashPassword(password), name, role: invite.role, tenantId: invite.tenantId },
      })
      await tx.staffMember.create({
        data: {
          tenantId: invite.tenantId,
          userId: user.id,
          name,
          sector: SECTOR[invite.role] || 'GERAL',
          roleTitle: TITLE[invite.role] || invite.role,
          permAdvanceStages: invite.role !== 'DRIVER',
          permEditRecords: invite.role === 'VET',
        },
      })
      return user
    })

    return sessionResponse(
      { ok: true, redirect: homeFor(user.role) },
      { sub: user.id, email: user.email, name: user.name, role: user.role, tenantId: user.tenantId },
      201
    )
  } catch (error) {
    if (error instanceof Error && error.message === 'INVITE_USED') {
      return NextResponse.json({ error: 'Este convite já foi usado. Entre pelo login.' }, { status: 410 })
    }
    console.error('POST /api/invites error:', error)
    return serverError()
  }
}
