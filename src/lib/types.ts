export const CATEGORIES = [
  'Conjuntos',
  'Macacões',
  'Tops',
  'Leggings',
  'Shorts',
] as const

export const SIZES = ['PP', 'P', 'M', 'G', 'GG', 'Único'] as const

export type Category = (typeof CATEGORIES)[number]
export type SizeOption = (typeof SIZES)[number]

export type ProductPhoto = {
  url: string
  alt: string
  color?: string
}

export type ProductVariant = {
  size: string
  color?: string
  stock: number
}

export type Product = {
  id: string
  name: string
  sku: string
  active: boolean
  featured: boolean
  category: string
  color: string
  description: string
  priceCents: number
  salePriceCents: number | null
  variants: ProductVariant[]
  photos: ProductPhoto[]
  sortOrder: number
}

export type ProductInput = Omit<Product, 'id' | 'sortOrder'> & {
  sortOrder?: number
}

export type Coupon = {
  id: string
  code: string
  percent: number
  active: boolean
  expiresAt: string | null
}

export type CouponInput = Omit<Coupon, 'id'>

export type StoreSettings = {
  storeName: string
  whatsappNumber: string
  instagramHandle: string
  announcementBar: string
  heroEyebrow: string
  heroTitle: string
  heroHighlight: string
  heroSubtitle: string
  heroBadge: string
  heroImageUrl: string
  logoUrl: string
  checkoutNote: string
  originZip: string
  itemWeightGrams: number
  freeShippingMinCents: number
}

export type ShippingOption = {
  id: string
  name: string
  company: string
  priceCents: number
  originalPriceCents: number
  deliveryDays: number
}
