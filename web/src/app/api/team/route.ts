import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { inviteCreateSchema } from '@/lib/schemas'
import { withTenant, OWNER_ROLES, badRequest, notFound, serverError } from '@/lib/api-utils'
import { inviteToken } from '@/lib/slug'

const INVITE_DAYS = 7

// Equipe do petshop: pessoas com acesso + convites pendentes. Só o dono gerencia.
export async function GET(req: NextRequest) {
  return withTenant(req, OWNER_ROLES, async (user) => {
    try {
      const [members, invites] = await Promise.all([
        prisma.user.findMany({
          where: { tenantId: user.tenantId },
          select: { id: true, name: true, email: true, role: true, isActive: true, createdAt: true },
          orderBy: { createdAt: 'asc' },
        }),
        prisma.invite.findMany({
          where: { tenantId: user.tenantId, acceptedAt: null, expiresAt: { gt: new Date() } },
          orderBy: { createdAt: 'desc' },
        }),
      ])
      return NextResponse.json({ members, invites })
    } catch (error) {
      console.error('GET /api/team error:', error)
      return serverError()
    }
  })
}

export async function POST(req: NextRequest) {
  return withTenant(req, OWNER_ROLES, async (user) => {
    try {
      const parsed = inviteCreateSchema.safeParse(await req.json().catch(() => null))
      if (!parsed.success) return badRequest(parsed.error.issues[0]?.message || 'Dados inválidos')
      const invite = await prisma.invite.create({
        data: {
          tenantId: user.tenantId,
          name: parsed.data.name,
          role: parsed.data.role,
          token: inviteToken(),
          expiresAt: new Date(Date.now() + INVITE_DAYS * 86400000),
        },
      })
      return NextResponse.json(invite, { status: 201 })
    } catch (error) {
      console.error('POST /api/team error:', error)
      return serverError()
    }
  })
}

// Cancela um convite pendente (?inviteId=) ou desativa/reativa um membro (?userId=&active=)
export async function DELETE(req: NextRequest) {
  return withTenant(req, OWNER_ROLES, async (user) => {
    try {
      const { searchParams } = new URL(req.url)
      const inviteId = searchParams.get('inviteId')
      const userId = searchParams.get('userId')
      if (inviteId) {
        const r = await prisma.invite.deleteMany({ where: { id: inviteId, tenantId: user.tenantId, acceptedAt: null } })
        return r.count ? NextResponse.json({ ok: true }) : notFound('Convite não encontrado')
      }
      if (userId) {
        if (userId === user.sub) return badRequest('Você não pode desativar a própria conta')
        const active = searchParams.get('active') === 'true'
        const r = await prisma.user.updateMany({ where: { id: userId, tenantId: user.tenantId }, data: { isActive: active } })
        return r.count ? NextResponse.json({ ok: true }) : notFound('Pessoa não encontrada')
      }
      return badRequest('Informe inviteId ou userId')
    } catch (error) {
      console.error('DELETE /api/team error:', error)
      return serverError()
    }
  })
}
