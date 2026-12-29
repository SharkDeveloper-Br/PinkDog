import { PrismaClient } from '@prisma/client'
import { hashPassword } from '../src/lib/auth'

// Seed de desenvolvimento: APAGA tudo e recria o petshop de demonstração (Pink Dog, fictícia).
// A conta da plataforma (SUPERADMIN) vem das variáveis PLATFORM_ADMIN_EMAIL / PLATFORM_ADMIN_PASSWORD do .env.
const prisma = new PrismaClient()
const DEMO = 'demo-pinkdog'

async function main() {
  await prisma.appointment.deleteMany()
  await prisma.pet.deleteMany()
  await prisma.client.deleteMany()
  await prisma.service.deleteMany()
  await prisma.staffMember.deleteMany()
  await prisma.invite.deleteMany()
  await prisma.user.deleteMany()
  await prisma.tenant.deleteMany()

  await prisma.tenant.create({
    data: { id: DEMO, name: 'Pink Dog', slug: 'pinkdog', city: 'São Paulo', status: 'ACTIVE', plan: 'FULL', isDemo: true, hasVet: true, hasPetTaxi: true },
  })

  // 1. Equipe da demo
  const mk = (email: string, password: string, name: string, role: string) =>
    prisma.user.create({ data: { email, password: hashPassword(password), name, role, tenantId: DEMO } })
  const owner = await mk('admin@pinkdog.vet', 'admin123', 'Beatriz Nogueira', 'OWNER')
  const vet = await mk('vet@pinkdog.vet', 'vet123', 'Dra. Camila Pink', 'VET')
  const groomer = await mk('spa@pinkdog.vet', 'spa123', 'Mariana Rocha', 'GROOMER')
  const driver = await mk('motorista@pinkdog.vet', 'motorista123', 'Marcos Silva', 'DRIVER')

  await prisma.staffMember.createMany({
    data: [
      { tenantId: DEMO, userId: owner.id, name: 'Beatriz Nogueira', sector: 'GERAL', roleTitle: 'Dona', permAdvanceStages: true, permEditRecords: true, permFinancial: true },
      { tenantId: DEMO, userId: vet.id, name: 'Dra. Camila Pink', sector: 'VET', roleTitle: 'Médica Veterinária Chefe', crmv: 'CRMV-SP 44.912', permAdvanceStages: true, permEditRecords: true },
      { tenantId: DEMO, userId: groomer.id, name: 'Mariana Rocha', sector: 'SPA', roleTitle: 'Groomer Senior', permAdvanceStages: true },
      { tenantId: DEMO, userId: driver.id, name: 'Marcos Silva', sector: 'GERAL', roleTitle: 'Motorista do Táxi Dog' },
    ],
  })

  // 2. Serviços
  await prisma.service.createMany({
    data: [
      { tenantId: DEMO, name: 'Banho Relax & Hidratação', category: 'BATH', price: 65, durationMin: 60 },
      { tenantId: DEMO, name: 'SPA & Tosa da Raça', category: 'GROOMING', price: 90, durationMin: 90 },
      { tenantId: DEMO, name: 'Consulta Clínica Geral', category: 'VET_CONSULT', price: 140, durationMin: 30 },
      { tenantId: DEMO, name: 'Vacina V10 / V8 Importada', category: 'VACCINE', price: 110, durationMin: 15 },
      { tenantId: DEMO, name: 'Check-up Preventivo Anual', category: 'CHECKUP', price: 290, durationMin: 45 },
    ],
  })

  // 3. Tutores & pets
  const client1 = await prisma.client.create({ data: { tenantId: DEMO, name: 'Igor Torres', phone: '(11) 98841-3320', email: 'igor@email.com', address: 'Rua das Acácias, 120' } })
  const pet1 = await prisma.pet.create({ data: { name: 'Shaggy', species: 'DOG', breed: 'Golden Retriever', weight: 31, alert: 'Não utilizar secador na potência máxima', clientId: client1.id } })
  const client2 = await prisma.client.create({ data: { tenantId: DEMO, name: 'Fernanda Lima', phone: '(11) 97123-4567' } })
  const pet2 = await prisma.pet.create({ data: { name: 'Paçoca', species: 'DOG', breed: 'Bulldog Francês', weight: 12, alert: 'Respiração ruidosa típica. Evitar estresse.', clientId: client2.id } })
  const client3 = await prisma.client.create({ data: { tenantId: DEMO, name: 'Carlos Eduardo', phone: '(11) 99876-1234' } })
  const pet3 = await prisma.pet.create({ data: { name: 'Luna', species: 'DOG', breed: 'Spitz Alemao', weight: 4, clientId: client3.id } })

  // 4. Agendamentos de hoje
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const svc = (category: string) => prisma.service.findFirstOrThrow({ where: { tenantId: DEMO, category } })
  const [bath, consult, grooming] = await Promise.all([svc('BATH'), svc('VET_CONSULT'), svc('GROOMING')])

  await prisma.appointment.createMany({
    data: [
      { tenantId: DEMO, date: today, time: '09:00', status: 'COMPLETED', petId: pet1.id, serviceId: bath.id, groomerId: groomer.id, priceCharged: 65, isPaid: true, paymentMethod: 'PIX', notes: 'Tosa higienica e unhas aparadas.' },
      { tenantId: DEMO, date: today, time: '11:30', status: 'WAITING', petId: pet2.id, serviceId: consult.id, vetId: vet.id, notes: 'Avaliação de secreção ocular crônica.' },
      { tenantId: DEMO, date: today, time: '14:00', status: 'SCHEDULED', petId: pet3.id, serviceId: grooming.id, groomerId: groomer.id },
    ],
  })

  // 5. Conta da plataforma (você)
  const pe = process.env.PLATFORM_ADMIN_EMAIL
  const pp = process.env.PLATFORM_ADMIN_PASSWORD
  if (pe && pp) {
    await prisma.user.create({ data: { email: pe.toLowerCase(), password: hashPassword(pp), name: 'Plataforma', role: 'SUPERADMIN' } })
  } else {
    console.log('Aviso: PLATFORM_ADMIN_EMAIL/PLATFORM_ADMIN_PASSWORD não definidos; conta da plataforma não criada.')
  }

  console.log('Seed concluido com sucesso!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
