import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { clientCreateSchema } from '@/lib/schemas'
import { withTenant, STAFF_ROLES, badRequest, serverError } from '@/lib/api-utils'

export async function GET(req: NextRequest) {
  return withTenant(req, STAFF_ROLES, async (user) => {
    try {
      const { searchParams } = new URL(req.url)
      const q = searchParams.get('q') || ''
      const clients = await prisma.client.findMany({
        where: {
          tenantId: user.tenantId,
          OR: [{ name: { contains: q } }, { phone: { contains: q } }, { pets: { some: { name: { contains: q } } } }],
        },
        include: { pets: true },
        orderBy: { createdAt: 'desc' },
      })
      return NextResponse.json(clients)
    } catch (error) {
      console.error('GET /api/clients error:', error)
      return serverError()
    }
  })
}

export async function POST(req: NextRequest) {
  return withTenant(req, STAFF_ROLES, async (user) => {
    try {
      const parsed = clientCreateSchema.safeParse(await req.json())
      if (!parsed.success) {
        return badRequest(parsed.error.issues.map((i: { message: string }) => i.message).join(', '))
      }
      const { name, phone, email, cpf, address, pet } = parsed.data
      const client = await prisma.client.create({
        data: {
          tenantId: user.tenantId,
          name,
          phone,
          email,
          cpf,
          address,
          pets: pet
            ? {
                create: {
                  name: pet.name,
                  species: pet.species,
                  breed: pet.breed,
                  weight: pet.weight,
                  birthDate: pet.birthDate ? new Date(pet.birthDate) : null,
                  alert: pet.alert,
                  notes: pet.notes,
                },
              }
            : undefined,
        },
        include: { pets: true },
      })
      return NextResponse.json(client, { status: 201 })
    } catch (error) {
      console.error('POST /api/clients error:', error)
      const err = error as { code?: string }
      if (err.code === 'P2002') return badRequest('Telefone ou CPF já cadastrado neste petshop')
      return serverError()
    }
  })
}
