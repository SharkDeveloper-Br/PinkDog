// Completa um banco JÁ EXISTENTE sem apagar nada:
// - garante o motorista da demo (DRIVER) na Pink Dog
// - cria/atualiza a conta da plataforma (SUPERADMIN) a partir do .env (PLATFORM_ADMIN_EMAIL / PLATFORM_ADMIN_PASSWORD)
// Uso: node --env-file=.env prisma/bootstrap.cjs
const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()
const DEMO = 'demo-pinkdog'

async function main() {
  const demo = await prisma.tenant.findUnique({ where: { id: DEMO } })
  if (demo) {
    const email = 'motorista@pinkdog.vet'
    if (!(await prisma.user.findUnique({ where: { email } }))) {
      const u = await prisma.user.create({ data: { email, password: bcrypt.hashSync('motorista123', 12), name: 'Marcos Silva', role: 'DRIVER', tenantId: DEMO } })
      await prisma.staffMember.create({ data: { tenantId: DEMO, userId: u.id, name: 'Marcos Silva', sector: 'GERAL', roleTitle: 'Motorista do Táxi Dog' } })
      console.log('Motorista da demo criado.')
    }
  }

  const pe = process.env.PLATFORM_ADMIN_EMAIL
  const pp = process.env.PLATFORM_ADMIN_PASSWORD
  if (!pe || !pp) {
    console.log('PLATFORM_ADMIN_EMAIL/PLATFORM_ADMIN_PASSWORD não definidos no .env; conta da plataforma não criada.')
    return
  }
  const email = pe.toLowerCase()
  const hash = bcrypt.hashSync(pp, 12)
  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) {
    await prisma.user.update({ where: { email }, data: { password: hash, role: 'SUPERADMIN', tenantId: null, isActive: true } })
    console.log('Conta da plataforma atualizada.')
  } else {
    await prisma.user.create({ data: { email, password: hash, name: 'Plataforma', role: 'SUPERADMIN' } })
    console.log('Conta da plataforma criada.')
  }
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
