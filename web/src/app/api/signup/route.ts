import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { hashPassword } from '@/lib/auth'
import { ownerSignupSchema } from '@/lib/schemas'
import { serverError, sessionResponse, homeFor } from '@/lib/api-utils'
import { uniqueTenantSlug } from '@/lib/slug'
import { phoneKey } from '@/lib/prospect'

// Cadastro do DONO: cria o petshop (em implantação) + a conta de dono + o registro de equipe do dono.
// Público. As respostas de dor e interesse ficam no petshop para aquecer a conversa de venda.
export async function POST(req: NextRequest) {
  try {
    const parsed = ownerSignupSchema.safeParse(await req.json().catch(() => null))
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {}
      for (const i of parsed.error.issues) {
        const k = i.path.join('.')
        if (!fieldErrors[k]) fieldErrors[k] = i.message
      }
      return NextResponse.json({ error: 'Confira os campos', fieldErrors }, { status: 400 })
    }
    const { petshop, pains, wants, owner } = parsed.data

    const taken = await prisma.user.findUnique({ where: { email: owner.email }, select: { id: true } })
    if (taken) {
      return NextResponse.json(
        { error: 'Este e-mail já tem conta. Entre pelo login.', fieldErrors: { 'owner.email': 'Este e-mail já tem conta. Entre pelo login.' } },
        { status: 409 }
      )
    }

    const slug = await uniqueTenantSlug(petshop.name)
    const { tenant, user } = await prisma.$transaction(async (tx) => {
      const tenant = await tx.tenant.create({
        data: {
          name: petshop.name,
          slug,
          city: petshop.city,
          whatsapp: owner.whatsapp,
          status: 'ONBOARDING',
          plan: 'FOUNDER',
          size: petshop.size,
          schedulingToday: petshop.schedulingToday,
          hasVet: petshop.hasVet,
          hasPetTaxi: petshop.hasPetTaxi,
          pains: JSON.stringify(pains),
          wants: JSON.stringify(wants),
        },
      })
      const user = await tx.user.create({
        data: { email: owner.email, password: hashPassword(owner.password), name: owner.name, role: 'OWNER', tenantId: tenant.id },
      })
      await tx.staffMember.create({
        data: {
          tenantId: tenant.id,
          userId: user.id,
          name: owner.name,
          sector: 'GERAL',
          roleTitle: 'Dono(a)',
          permAdvanceStages: true,
          permEditRecords: true,
          permFinancial: true,
        },
      })
      // Se este petshop veio da prospecção, o lead passa para "Cadastrou"
      await tx.lead.updateMany({
        where: { phoneKey: phoneKey(owner.whatsapp), status: { not: 'DISCARDED' } },
        data: { status: 'SIGNED_UP' },
      })
      return { tenant, user }
    })

    return sessionResponse(
      { ok: true, tenant: { id: tenant.id, name: tenant.name, slug: tenant.slug }, redirect: homeFor('OWNER') },
      { sub: user.id, email: user.email, name: user.name, role: 'OWNER', tenantId: tenant.id },
      201
    )
  } catch (error) {
    console.error('POST /api/signup error:', error)
    return serverError()
  }
}
