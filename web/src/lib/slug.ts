import { prisma } from './prisma'
import { randomBytes } from 'crypto'

export function slugify(s: string) {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'petshop'
}

export async function uniqueTenantSlug(name: string) {
  const base = slugify(name)
  for (let i = 0; i < 50; i++) {
    const slug = i === 0 ? base : `${base}-${i + 1}`
    const exists = await prisma.tenant.findUnique({ where: { slug }, select: { id: true } })
    if (!exists) return slug
  }
  return `${base}-${randomBytes(3).toString('hex')}`
}

export function inviteToken() {
  return randomBytes(24).toString('base64url')
}
