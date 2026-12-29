// Busca petshops no Google Places (API New, Text Search) e grava um JSON para revisar e importar.
// Uso: node scripts/garimpar-places.cjs <saida.json> "pet shop em Vila Galvão, Guarulhos" ["banho e tosa em Pimentas, Guarulhos" ...]
// Precisa de GOOGLE_PLACES_API_KEY no web/.env. Cada página (até 20 lugares) é uma chamada cobrada pelo Google.
const fs = require('fs')
const { loadEnv, phoneKey, splitWebsite, guessPetTaxi, scoreLead } = require('./leads-lib.cjs')

loadEnv()
const KEY = process.env.GOOGLE_PLACES_API_KEY
const [out, ...queries] = process.argv.slice(2)
if (!KEY) { console.error('Falta GOOGLE_PLACES_API_KEY no web/.env'); process.exit(1) }
if (!out || queries.length === 0) { console.error('Uso: node scripts/garimpar-places.cjs <saida.json> "consulta" ...'); process.exit(1) }

const FIELDS = [
  'places.id', 'places.displayName', 'places.formattedAddress', 'places.addressComponents',
  'places.nationalPhoneNumber', 'places.websiteUri', 'places.rating', 'places.userRatingCount',
  'places.googleMapsUri', 'places.businessStatus', 'nextPageToken',
].join(',')
const MAX_PAGES = 3 // até 60 resultados por consulta

async function search(textQuery) {
  const found = []
  let pageToken
  for (let page = 0; page < MAX_PAGES; page++) {
    const r = await fetch('https://places.googleapis.com/v1/places:searchText', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': KEY, 'X-Goog-FieldMask': FIELDS },
      body: JSON.stringify({ textQuery, languageCode: 'pt-BR', regionCode: 'BR', pageSize: 20, ...(pageToken && { pageToken }) }),
    })
    if (!r.ok) throw new Error(`Places ${r.status}: ${await r.text()}`)
    const data = await r.json()
    found.push(...(data.places ?? []))
    pageToken = data.nextPageToken
    if (!pageToken) break
  }
  return found
}

function toLead(p) {
  const comp = (type) => p.addressComponents?.find((c) => c.types?.includes(type))?.longText ?? null
  const name = p.displayName?.text ?? ''
  const lead = {
    business: name,
    city: comp('administrative_area_level_2') ?? 'Guarulhos',
    neighborhood: comp('sublocality_level_1') ?? comp('sublocality'),
    address: p.formattedAddress ?? null,
    whatsapp: p.nationalPhoneNumber ?? '',
    placeId: p.id,
    mapsUrl: p.googleMapsUri ?? null,
    rating: p.rating ?? null,
    reviews: p.userRatingCount ?? 0,
    ...splitWebsite(p.websiteUri),
    hasPetTaxi: guessPetTaxi(name),
    source: 'MAPS',
  }
  return { ...lead, score: scoreLead(lead) }
}

;(async () => {
  const byId = new Map()
  for (const q of queries) {
    const places = await search(q)
    console.log(`${q}: ${places.length} lugares`)
    for (const p of places) if (p.businessStatus !== 'CLOSED_PERMANENTLY') byId.set(p.id, p)
  }
  const leads = [...byId.values()].map(toLead).filter((l) => phoneKey(l.whatsapp).length >= 10)
  leads.sort((a, b) => b.score - a.score)
  fs.writeFileSync(out, JSON.stringify(leads, null, 2))
  console.log(`${leads.length} petshops com telefone gravados em ${out} (${leads.filter((l) => !l.website).length} sem site)`)
})().catch((e) => { console.error(e.message); process.exit(1) })
