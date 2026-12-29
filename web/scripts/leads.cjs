// Consulta e atualiza leads pela linha de comando (usado pelas skills de prospecção).
// node scripts/leads.cjs listar [STATUS|hoje] [--limite 20]
// node scripts/leads.cjs atualizar <id> '{"hasPetTaxi":true,"pitch":"...","notes":"...","status":"CONTACTED","nextFollowUpAt":"2026-12-20"}'
const { PrismaClient } = require('@prisma/client')
const { loadEnv, scoreLead } = require('./leads-lib.cjs')

loadEnv()
const prisma = new PrismaClient()
const STATUSES = ['NEW', 'CONTACTED', 'REPLIED', 'DEMO', 'SIGNED_UP', 'DISCARDED']
const EDITABLE = ['status', 'name', 'notes', 'pitch', 'hasPetTaxi', 'instagram', 'website', 'neighborhood', 'nextFollowUpAt']

async function listar(filtro, limite) {
  const endOfToday = new Date(); endOfToday.setHours(23, 59, 59, 999)
  const where =
    filtro === 'hoje'
      ? { OR: [{ status: 'NEW' }, { status: { in: ['CONTACTED', 'REPLIED', 'DEMO'] }, nextFollowUpAt: { lte: endOfToday } }] }
      : filtro ? { status: filtro } : { status: { not: 'DISCARDED' } }
  const leads = await prisma.lead.findMany({
    where, take: limite,
    orderBy: [{ score: { sort: 'desc', nulls: 'last' } }, { createdAt: 'asc' }],
  })
  console.log(JSON.stringify(leads, null, 2))
}

async function atualizar(id, json) {
  const input = JSON.parse(json)
  const data = {}
  for (const k of EDITABLE) if (k in input) data[k] = input[k]
  if (data.status && !STATUSES.includes(data.status)) throw new Error(`status inválido: ${data.status}`)
  if (typeof data.nextFollowUpAt === 'string') data.nextFollowUpAt = new Date(`${data.nextFollowUpAt}T12:00:00`)
  if (data.status === 'CONTACTED') data.lastContactAt = new Date()
  const current = await prisma.lead.findUniqueOrThrow({ where: { id } })
  data.score = scoreLead({ ...current, ...data })
  const l = await prisma.lead.update({ where: { id }, data })
  console.log(`ok: ${l.business} (nota ${l.score}, ${l.status})`)
}

;(async () => {
  const [cmd, a, b, c] = process.argv.slice(2)
  if (cmd === 'listar') {
    const lim = a === '--limite' ? Number(b) : b === '--limite' ? Number(c) : 50
    await listar(a && a !== '--limite' ? a : undefined, lim)
  } else if (cmd === 'atualizar' && a && b) await atualizar(a, b)
  else console.error("Uso: listar [STATUS|hoje] [--limite N] | atualizar <id> '<json>'")
})()
  .catch((e) => { console.error(e.message); process.exitCode = 1 })
  .finally(() => prisma.$disconnect())
