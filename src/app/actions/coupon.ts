'use server'

import { findActiveCouponByCode } from '@/lib/db'

export async function checkCoupon(input: string) {
  const code = typeof input === 'string' ? input.trim().toUpperCase() : ''
  if (!/^[A-Z0-9_-]{2,32}$/.test(code)) return null
  const coupon = await findActiveCouponByCode(code)
  if (!coupon) return null
  return { code: coupon.code, percent: coupon.percent }
}
