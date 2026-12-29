// Importa uma lista de petshops (JSON) para a tabela Lead, sem duplicar.
// Uso: node scripts/importar-leads.cjs <lista.json> [--dry]
// Cada item: { business, city, whatsapp, neighborhood?, address?, website?, instagram?, mapsUrl?,
//              placeId?, rating?, reviews?, hasPetTaxi?, pitch?, notes?, source? ("MAPS" | "MANUAL") }
// Duplicado = mesmo placeId ou mesmo telefone. Duplicados só ganham os campos que estavam vazios;
// status e anotações existentes nunca são sobrescritos.
const fs = require('fs')
const { PrismaClient } = require('@prisma/client')
const { loadEnv, phoneKey, splitWebsite, scoreLead } = require('./leads-lib.cjs')

loadEnv()
const [file, flag] = process.argv.slice(2)
if (!file) { console.error('Uso: node scripts/importar-leads.cjs <lista.json> [--dry]'); process.exit(1) }
const dry = flag === '--dry'
const prisma = new PrismaClient()

const FILLABLE = ['neighborhood', 'address', 'website', 'instagram', 'mapsUrl', 'placeId', 'rating', 'reviews', 'hasPetTaxi', 'pitch']

;(async () => {
  const items = JSON.parse(fs.readFileSync(file, 'utf8'))
  let created = 0, updated = 0, skipped = 0
  for (const raw of items) {
    if (!raw.business || phoneKey(raw.whatsapp).length < 10) { skipped++; continue }
    const site = raw.website ? splitWebsite(raw.website) : { website: null, instagram: null }
    const l = {
      ...raw,
      city: raw.city || 'Guarulhos',
      website: site.website,
      instagram: raw.instagram || site.instagram,
      hasPetTaxi: raw.hasPetTaxi ?? null,
      source: raw.source || 'MANUAL',
    }
    const key = phoneKey(l.whatsapp)
    const existing = await prisma.lead.findFirst({
      where: { OR: [...(l.placeId ? [{ placeId: l.placeId }] : []), { phoneKey: key }] },
    })
    if (existing) {
      const data = {}
      for (const f of FILLABLE) if (existing[f] == null && l[f] != null) data[f] = l[f]
      if (Object.keys(data).length) {
        data.score = scoreLead({ ...existing, ...data })
        if (!dry) await prisma.lead.update({ where: { id: existing.id }, data })
        updated++
      } else skipped++
      continue
    }
    const data = {
      business: l.business, city: l.city, whatsapp: l.whatsapp, phoneKey: key, source: l.source,
      name: l.name ?? null, notes: l.notes ?? null,
      ...Object.fromEntries(FILLABLE.map((f) => [f, l[f] ?? null])),
    }
    data.score = l.score ?? scoreLead(data)
    if (!dry) await prisma.lead.create({ data })
    created++
  }
  console.log(`${dry ? '[simulação] ' : ''}${created} novos, ${updated} completados, ${skipped} ignorados (duplicados ou sem telefone)`)
})()
  .catch((e) => { console.error(e); process.exitCode = 1 })
  .finally(() => prisma.$disconnect())
