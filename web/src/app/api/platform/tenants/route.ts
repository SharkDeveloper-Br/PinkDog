import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { tenantStatusSchema } from '@/lib/schemas'
import { withAuthRole, PLATFORM_ROLES, badRequest, notFound, serverError } from '@/lib/api-utils'

// Painel da plataforma: todos os petshops, com as respostas do cadastro e o dono.
export async function GET(req: NextRequest) {
  return withAuthRole(req, PLATFORM_ROLES, async () => {
    try {
      const tenants = await prisma.tenant.findMany({
        orderBy: { createdAt: 'desc' },
        include: {
          users: { where: { role: { in: ['OWNER', 'ADMIN'] } }, select: { name: true, email: true } },
          _count: { select: { users: true, clients: true, appointments: true } },
        },
      })
      return NextResponse.json(
        tenants.map((t) => ({
          ...t,
          pains: t.pains ? JSON.parse(t.pains) : [],
          wants: t.wants ? JSON.parse(t.wants) : [],
        }))
      )
    } catch (error) {
      console.error('GET /api/platform/tenants error:', error)
      return serverError()
    }
  })
}

// Libera (ACTIVE), volta para implantação ou suspende um petshop
export async function PATCH(req: NextRequest) {
  return withAuthRole(req, PLATFORM_ROLES, async () => {
    try {
      const parsed = tenantStatusSchema.safeParse(await req.json().catch(() => null))
      if (!parsed.success) return badRequest('Dados inválidos')
      const t = await prisma.tenant.findUnique({ where: { id: parsed.data.id }, select: { isDemo: true } })
      if (!t) return notFound('Petshop não encontrado')
      if (t.isDemo) return badRequest('O petshop de demonstração não pode mudar de status')
      const updated = await prisma.tenant.update({ where: { id: parsed.data.id }, data: { status: parsed.data.status } })
      return NextResponse.json(updated)
    } catch (error) {
      console.error('PATCH /api/platform/tenants error:', error)
      return serverError()
    }
  })
}
