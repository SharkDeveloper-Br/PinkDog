import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { leadCreateSchema, leadUpdateSchema } from '@/lib/schemas'
import { phoneKey } from '@/lib/prospect'
import { withAuthRole, PLATFORM_ROLES, badRequest, notFound, serverError } from '@/lib/api-utils'

// POST é público (contato simples). GET/PATCH só para a plataforma (SUPERADMIN).

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null)
    const parsed = leadCreateSchema.safeParse(body)
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {}
      for (const i of parsed.error.issues) {
        const k = String(i.path[0] ?? 'form')
        if (!fieldErrors[k]) fieldErrors[k] = i.message
      }
      return NextResponse.json({ error: 'Confira os campos', fieldErrors }, { status: 400 })
    }
    const { name, business, city, whatsapp } = parsed.data
    await prisma.lead.create({ data: { name, business, city, whatsapp, phoneKey: phoneKey(whatsapp), source: 'INBOUND' } })
    return NextResponse.json({ ok: true }, { status: 201 })
  } catch (error) {
    console.error('POST /api/leads error:', error)
    return serverError()
  }
}

export async function GET(req: NextRequest) {
  return withAuthRole(req, PLATFORM_ROLES, async () => {
    try {
      const leads = await prisma.lead.findMany({ orderBy: [{ score: { sort: 'desc', nulls: 'last' } }, { createdAt: 'desc' }] })
      return NextResponse.json(leads)
    } catch (error) {
      console.error('GET /api/leads error:', error)
      return serverError()
    }
  })
}

export async function PATCH(req: NextRequest) {
  return withAuthRole(req, PLATFORM_ROLES, async () => {
    try {
      const parsed = leadUpdateSchema.safeParse(await req.json().catch(() => null))
      if (!parsed.success) return badRequest('Dados inválidos')
      const { id, nextFollowUpAt, ...rest } = parsed.data
      const data: Record<string, unknown> = { ...rest }
      if (nextFollowUpAt !== undefined) data.nextFollowUpAt = nextFollowUpAt ? new Date(`${nextFollowUpAt}T12:00:00`) : null
      if (rest.status === 'CONTACTED') data.lastContactAt = new Date()
      const updated = await prisma.lead.update({ where: { id }, data })
      return NextResponse.json(updated)
    } catch (error) {
      const err = error as { code?: string }
      if (err.code === 'P2025') return notFound('Interessado não encontrado')
      console.error('PATCH /api/leads error:', error)
      return serverError()
    }
  })
}
