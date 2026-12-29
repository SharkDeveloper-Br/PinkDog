import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/api-utils'

const TENANT_SELECT = { id: true, name: true, slug: true, status: true, plan: true, isDemo: true, hasVet: true, hasPetTaxi: true } as const

export async function GET(req: NextRequest) {
  const payload = await requireAuth(req)
  if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  if (payload.role === 'CLIENT') {
    const client = await prisma.client.findUnique({
      where: { id: payload.sub },
      include: {
        pets: { include: { appointments: { orderBy: { date: 'desc' }, take: 5 } } },
        tenant: { select: TENANT_SELECT },
      },
    })
    if (!client) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    return NextResponse.json({
      id: client.id,
      name: client.name,
      email: client.email,
      phone: client.phone,
      role: 'CLIENT',
      pets: client.pets,
      tenant: client.tenant,
    })
  }

  const user = await prisma.user.findUnique({ where: { id: payload.sub }, include: { tenant: { select: TENANT_SELECT } } })
  if (!user) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json({ id: user.id, name: user.name, email: user.email, role: user.role, tenant: user.tenant })
}
