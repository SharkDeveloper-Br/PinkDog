// Regras compartilhadas da prospecção (usadas por garimpar-places e importar-leads).
const fs = require('fs')
const path = require('path')

// Lê web/.env sem dependência extra (só chaves simples KEY=valor).
function loadEnv() {
  const file = path.join(__dirname, '..', '.env')
  if (!fs.existsSync(file)) return
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*"?([^"]*)"?\s*$/)
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2]
  }
}

function phoneKey(phone) {
  const d = String(phone || '').replace(/\D/g, '')
  return d.length > 11 && d.startsWith('55') ? d.slice(2) : d
}

const SOCIAL = /instagram\.com|facebook\.com|fb\.com|linktr\.ee|wa\.me|whatsapp\.com|beacons\.ai/i
// Link de rede social não conta como site próprio.
function splitWebsite(url) {
  if (!url) return { website: null, instagram: null }
  if (/instagram\.com/i.test(url)) return { website: null, instagram: url }
  if (SOCIAL.test(url)) return { website: null, instagram: null }
  return { website: url, instagram: null }
}

const TAXI = /t[aá]xi|leva\s*e\s*traz|busca\s*e\s*entrega|transporte/i
function guessPetTaxi(...texts) {
  return texts.some((t) => t && TAXI.test(t)) ? true : null
}

// Nota 0-100 para o cliente ideal: petshop médio, sem site, com Táxi Dog.
function scoreLead(l) {
  let s = 0
  if (!l.website) s += 30
  if (l.hasPetTaxi === true) s += 30
  else if (l.hasPetTaxi == null) s += 10
  const r = l.reviews ?? 0
  if (r >= 40 && r <= 400) s += 25 // médio porte
  else if ((r >= 15 && r < 40) || (r > 400 && r <= 800)) s += 12
  if ((l.rating ?? 0) >= 4.3) s += 10
  if (/^\d{2}9\d{8}$/.test(phoneKey(l.whatsapp))) s += 5 // celular: WhatsApp provável
  return Math.min(100, s)
}

module.exports = { loadEnv, phoneKey, splitWebsite, guessPetTaxi, scoreLead }
