import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { staffUpdateSchema } from '@/lib/schemas'
import { withTenant, MANAGER_ROLES, OWNER_ROLES, badRequest, notFound, serverError } from '@/lib/api-utils'

export async function GET(req: NextRequest) {
  return withTenant(req, MANAGER_ROLES, async (user) => {
    try {
      const staff = await prisma.staffMember.findMany({
        where: { tenantId: user.tenantId },
        include: { user: { select: { id: true, email: true, name: true, role: true, isActive: true } } },
        orderBy: { createdAt: 'desc' },
      })
      return NextResponse.json(staff)
    } catch (error) {
      console.error('GET /api/staff error:', error)
      return serverError()
    }
  })
}

export async function PATCH(req: NextRequest) {
  return withTenant(req, OWNER_ROLES, async (user) => {
    try {
      const parsed = staffUpdateSchema.safeParse(await req.json())
      if (!parsed.success) {
        return badRequest(parsed.error.issues.map((i: { message: string }) => i.message).join(', '))
      }
      const { id, ...data } = parsed.data
      const r = await prisma.staffMember.updateMany({ where: { id, tenantId: user.tenantId }, data })
      if (r.count === 0) return notFound('Funcionario nao encontrado')
      return NextResponse.json(await prisma.staffMember.findUnique({ where: { id } }))
    } catch (error) {
      console.error('PATCH /api/staff error:', error)
      return serverError()
    }
  })
}
