import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { hashPassword } from '@/lib/auth'
import { clientRegisterSchema } from '@/lib/schemas'
import { badRequest, serverError, sessionResponse } from '@/lib/api-utils'
import { DEMO_TENANT_SLUG } from '@/lib/config'

// Cadastro de TUTOR num petshop. Sem slug, cai no petshop de demonstração.
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const parsed = clientRegisterSchema.safeParse(body)
    if (!parsed.success) {
      return badRequest(parsed.error.issues.map((i: { message: string }) => i.message).join(', '))
    }

    const slug = typeof body?.tenantSlug === 'string' ? body.tenantSlug : DEMO_TENANT_SLUG
    const tenant = await prisma.tenant.findUnique({ where: { slug } })
    if (!tenant || tenant.status !== 'ACTIVE') return badRequest('Petshop não encontrado ou ainda em implantação')

    const { name, phone, email, cpf, address, password, pet } = parsed.data

    const existing = await prisma.client.findUnique({ where: { tenantId_phone: { tenantId: tenant.id, phone } } })
    if (existing) return badRequest('Telefone já cadastrado. Faça login ou use outro número.')

    const client = await prisma.client.create({
      data: {
        tenantId: tenant.id,
        name,
        phone,
        email,
        cpf,
        address,
        password: hashPassword(password),
        pets: {
          create: {
            name: pet.name,
            species: pet.species,
            breed: pet.breed,
            weight: pet.weight,
            birthDate: pet.birthDate ? new Date(pet.birthDate) : null,
            alert: pet.alert,
            notes: pet.notes,
            preferredSector: pet.preferredSector || 'SPA',
          },
        },
      },
      include: { pets: true },
    })

    return sessionResponse(
      { id: client.id, name: client.name, phone: client.phone, email: client.email, role: 'CLIENT', pets: client.pets },
      { sub: client.id, email: client.email || client.phone, name: client.name, role: 'CLIENT', tenantId: tenant.id },
      201
    )
  } catch (error) {
    console.error('Register error:', error)
    const err = error as { code?: string }
    if (err.code === 'P2002') return badRequest('CPF ou telefone já cadastrado neste petshop')
    return serverError()
  }
}
