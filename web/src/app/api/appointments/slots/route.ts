import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withTenant, badRequest, serverError } from '@/lib/api-utils'

const SLOTS = [
  '08:00', '09:00', '10:00', '11:00',
  '14:00', '15:00', '16:00', '17:00',
]

export async function GET(req: NextRequest) {
  return withTenant(req, null, async (user) => {
    try {
      const { searchParams } = new URL(req.url)
      const dateParam = searchParams.get('date')

      if (!dateParam) {
        return badRequest('Data obrigatoria (YYYY-MM-DD)')
      }

      const date = new Date(dateParam + 'T00:00:00')
      if (isNaN(date.getTime())) {
        return badRequest('Data invalida')
      }

      const nextDay = new Date(date.getTime() + 86400000)

      const appointments = await prisma.appointment.findMany({
        where: {
          tenantId: user.tenantId,
          date: {
            gte: date,
            lt: nextDay,
          },
          status: {
            not: 'CANCELLED',
          },
        },
        select: {
          time: true,
        },
      })

      const occupied = new Set(appointments.map((a) => a.time))

      const slots = SLOTS.map((time) => ({
        time,
        available: !occupied.has(time),
        reason: occupied.has(time) ? 'Ocupado' : undefined,
      }))

      return NextResponse.json({ date: dateParam, slots })
    } catch (error) {
      console.error('GET /api/appointments/slots error:', error)
      return serverError()
    }
  })
}
