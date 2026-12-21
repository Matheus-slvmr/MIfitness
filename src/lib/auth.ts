import crypto from 'crypto'
import { cookies } from 'next/headers'

const COOKIE_NAME = 'mi_admin_session'
const REMEMBER_MAX_AGE_SECONDS = 60 * 60 * 24 * 90 // 90 dias
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 12 // 12 horas (sessão temporária)

function getAdminPassword(): string {
  return process.env.ADMIN_PASSWORD || 'mifitness2026'
}

export function isUsingDefaultPassword(): boolean {
  return !process.env.ADMIN_PASSWORD
}

function getSigningSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    `mi-fitness-local-${getAdminPassword()}`
  )
}

function signToken(payload: string): string {
  return crypto
    .createHmac('sha256', getSigningSecret())
    .update(payload)
    .digest('base64url')
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a)
  const bufB = Buffer.from(b)
  if (bufA.length !== bufB.length) return false
  return crypto.timingSafeEqual(bufA, bufB)
}

export function verifyPassword(input: string): boolean {
  if (!input) return false
  return safeEqual(input, getAdminPassword())
}

export async function createAdminSession(remember = true): Promise<void> {
  const ttlSeconds = remember
    ? REMEMBER_MAX_AGE_SECONDS
    : SESSION_MAX_AGE_SECONDS
  const expiresAt = Date.now() + ttlSeconds * 1000
  const payload = `admin.${expiresAt}`
  const sig = signToken(payload)
  const token = `${payload}.${sig}`

  const cookieStore = await cookies()
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    ...(remember ? { maxAge: REMEMBER_MAX_AGE_SECONDS } : {}),
  })
}

export async function clearAdminSession(): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.delete(COOKIE_NAME)
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies()
  const token = cookieStore.get(COOKIE_NAME)?.value
  if (!token) return false

  const parts = token.split('.')
  if (parts.length !== 3) return false
  const [role, expStr, sig] = parts
  if (role !== 'admin') return false

  const exp = Number(expStr)
  if (!Number.isFinite(exp) || exp <= Date.now()) return false

  const expectedSig = signToken(`${role}.${expStr}`)
  return safeEqual(sig, expectedSig)
}
