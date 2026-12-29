import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { petCreateSchema } from '@/lib/schemas'
import { withTenant, STAFF_ROLES, badRequest, serverError } from '@/lib/api-utils'

export async function GET(req: NextRequest) {
  return withTenant(req, null, async (user) => {
    try {
      if (user.role !== 'CLIENT' && !STAFF_ROLES.includes(user.role)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
      const { searchParams } = new URL(req.url)
      // Tutor só vê os próprios pets; equipe pode filtrar por tutor
      const clientId = user.role === 'CLIENT' ? user.sub : searchParams.get('clientId')
      const pets = await prisma.pet.findMany({
        where: { client: { tenantId: user.tenantId }, ...(clientId ? { clientId } : {}) },
        include: { client: true, appointments: { orderBy: { date: 'desc' }, take: 5 } },
      })
      return NextResponse.json(pets)
    } catch (error) {
      console.error('GET /api/pets error:', error)
      return serverError()
    }
  })
}

export async function POST(req: NextRequest) {
  return withTenant(req, STAFF_ROLES, async (user) => {
    try {
      const parsed = petCreateSchema.safeParse(await req.json())
      if (!parsed.success) {
        return badRequest(parsed.error.issues.map((i: { message: string }) => i.message).join(', '))
      }
      const data = parsed.data
      const client = await prisma.client.findUnique({ where: { id: data.clientId }, select: { tenantId: true } })
      if (!client || client.tenantId !== user.tenantId) return badRequest('Cliente nao encontrado')
      const pet = await prisma.pet.create({
        data: {
          name: data.name,
          species: data.species,
          breed: data.breed,
          weight: data.weight,
          birthDate: data.birthDate ? new Date(data.birthDate) : null,
          alert: data.alert,
          notes: data.notes,
          clientId: data.clientId,
        },
      })
      return NextResponse.json(pet, { status: 201 })
    } catch (error) {
      console.error('POST /api/pets error:', error)
      return serverError()
    }
  })
}
