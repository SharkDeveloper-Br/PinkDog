import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { appointmentCreateSchema, appointmentUpdateSchema } from '@/lib/schemas'
import { withTenant, STAFF_ROLES, badRequest, notFound, serverError, forbidden } from '@/lib/api-utils'

const INCLUDE = {
  pet: { include: { client: true } },
  service: true,
  vet: { select: { id: true, name: true, email: true } },
  groomer: { select: { id: true, name: true, email: true } },
} as const

export async function GET(req: NextRequest) {
  return withTenant(req, null, async (user) => {
    try {
      const { searchParams } = new URL(req.url)
      const date = searchParams.get('date')
      const status = searchParams.get('status')
      const petId = searchParams.get('petId')

      const where: Record<string, unknown> = { tenantId: user.tenantId }
      if (status) where.status = status
      if (petId) where.petId = petId
      // Tutor só enxerga os agendamentos dos próprios pets
      if (user.role === 'CLIENT') where.pet = { clientId: user.sub }
      if (date) {
        const d = new Date(date)
        if (isNaN(d.getTime())) return badRequest('Data invalida')
        where.date = { gte: d, lt: new Date(d.getTime() + 86400000) }
      }

      const appointments = await prisma.appointment.findMany({ where, include: INCLUDE, orderBy: [{ date: 'asc' }, { time: 'asc' }] })
      return NextResponse.json(appointments)
    } catch (error) {
      console.error('GET /api/appointments error:', error)
      return serverError()
    }
  })
}

export async function POST(req: NextRequest) {
  return withTenant(req, null, async (user) => {
    try {
      const parsed = appointmentCreateSchema.safeParse(await req.json())
      if (!parsed.success) {
        return badRequest(parsed.error.issues.map((i: { message: string }) => i.message).join(', '))
      }
      const data = parsed.data

      // pet e serviço precisam ser deste petshop (e o pet, do tutor logado)
      const [pet, service] = await Promise.all([
        prisma.pet.findUnique({ where: { id: data.petId }, select: { clientId: true, client: { select: { tenantId: true } } } }),
        prisma.service.findUnique({ where: { id: data.serviceId }, select: { tenantId: true } }),
      ])
      if (!pet || pet.client.tenantId !== user.tenantId) return forbidden()
      if (!service || service.tenantId !== user.tenantId) return badRequest('Serviço não encontrado')
      if (user.role === 'CLIENT' && pet.clientId !== user.sub) return forbidden()
      if (user.role !== 'CLIENT' && !STAFF_ROLES.includes(user.role)) return forbidden()

      for (const uid of [data.vetId, data.groomerId]) {
        if (!uid) continue
        const u = await prisma.user.findUnique({ where: { id: uid }, select: { tenantId: true } })
        if (!u || u.tenantId !== user.tenantId) return badRequest('Profissional não encontrado')
      }

      const appointment = await prisma.appointment.create({
        data: {
          tenantId: user.tenantId,
          date: new Date(data.date + 'T00:00:00'),
          time: data.time,
          petId: data.petId,
          serviceId: data.serviceId,
          vetId: data.vetId,
          groomerId: data.groomerId,
          tutorNotes: data.tutorNotes,
          priceCharged: data.priceCharged,
        },
        include: { pet: { include: { client: true } }, service: true },
      })
      return NextResponse.json(appointment, { status: 201 })
    } catch (error) {
      console.error('POST /api/appointments error:', error)
      return serverError()
    }
  })
}

export async function PATCH(req: NextRequest) {
  return withTenant(req, STAFF_ROLES, async (user) => {
    try {
      const parsed = appointmentUpdateSchema.safeParse(await req.json())
      if (!parsed.success) {
        return badRequest(parsed.error.issues.map((i: { message: string }) => i.message).join(', '))
      }
      const { id, ...data } = parsed.data
      const updateData: Record<string, unknown> = {}
      if (data.status !== undefined) updateData.status = data.status
      if (data.currentStep !== undefined) updateData.currentStep = data.currentStep
      if (data.notes !== undefined) updateData.notes = data.notes
      if (data.priceCharged !== undefined) updateData.priceCharged = data.priceCharged
      if (data.isPaid !== undefined) updateData.isPaid = data.isPaid
      if (data.paymentMethod !== undefined) updateData.paymentMethod = data.paymentMethod

      // updateMany com tenantId: nunca altera agendamento de outro petshop
      const r = await prisma.appointment.updateMany({ where: { id, tenantId: user.tenantId }, data: updateData })
      if (r.count === 0) return notFound('Agendamento nao encontrado')
      const updated = await prisma.appointment.findUnique({ where: { id } })
      return NextResponse.json(updated)
    } catch (error) {
      console.error('PATCH /api/appointments error:', error)
      return serverError()
    }
  })
}
