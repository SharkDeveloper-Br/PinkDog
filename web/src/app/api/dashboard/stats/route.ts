import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withTenant, MANAGER_ROLES, serverError } from '@/lib/api-utils'

export async function GET(req: NextRequest) {
  return withTenant(req, MANAGER_ROLES, async (user) => {
    try {
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      const tomorrow = new Date(today.getTime() + 86400000)
      const base = { tenantId: user.tenantId, date: { gte: today, lt: tomorrow } }

      const [totalToday, completedToday, bathCount, vetCount, revenueAgg] = await Promise.all([
        prisma.appointment.count({ where: base }),
        prisma.appointment.count({ where: { ...base, status: 'COMPLETED' } }),
        prisma.appointment.count({ where: { ...base, service: { category: 'BATH' } } }),
        prisma.appointment.count({ where: { ...base, service: { category: 'VET_CONSULT' } } }),
        prisma.appointment.aggregate({ where: { ...base, isPaid: true }, _sum: { priceCharged: true } }),
      ])

      return NextResponse.json({
        totalToday,
        completedToday,
        remaining: totalToday - completedToday,
        bathCount,
        vetCount,
        revenue: revenueAgg._sum.priceCharged || 0,
      })
    } catch (error) {
      console.error('GET /api/dashboard/stats error:', error)
      return serverError()
    }
  })
}
