import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { serviceCreateSchema } from '@/lib/schemas'
import { withTenant, OWNER_ROLES, badRequest, serverError } from '@/lib/api-utils'

export async function GET(req: NextRequest) {
  return withTenant(req, null, async (user) => {
    try {
      const services = await prisma.service.findMany({
        where: { tenantId: user.tenantId, isActive: true },
        orderBy: { category: 'asc' },
      })
      return NextResponse.json(services)
    } catch (error) {
      console.error('GET /api/services error:', error)
      return serverError()
    }
  })
}

export async function POST(req: NextRequest) {
  return withTenant(req, OWNER_ROLES, async (user) => {
    try {
      const parsed = serviceCreateSchema.safeParse(await req.json())
      if (!parsed.success) {
        return badRequest(parsed.error.issues.map((i: { message: string }) => i.message).join(', '))
      }
      const service = await prisma.service.create({ data: { ...parsed.data, tenantId: user.tenantId } })
      return NextResponse.json(service, { status: 201 })
    } catch (error) {
      console.error('POST /api/services error:', error)
      return serverError()
    }
  })
}
