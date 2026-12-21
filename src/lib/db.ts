import crypto from 'crypto'
import fs from 'fs/promises'
import path from 'path'
import { getDatabase } from '@netlify/database'
import { DEFAULT_COUPONS, DEFAULT_PRODUCTS, DEFAULT_SETTINGS } from './seed-data'
import type {
  Coupon,
  CouponInput,
  Product,
  ProductInput,
  ProductPhoto,
  ProductVariant,
  StoreSettings,
} from './types'

type LocalStoreData = {
  products: Product[]
  coupons: Coupon[]
  settings: StoreSettings
}

const LOCAL_DATA_PATH = path.join(process.cwd(), '.local-data', 'store.json')

function hasNetlifyDatabase(): boolean {
  return Boolean(process.env.NETLIFY_DB_URL)
}

function getNetlifyDb() {
  return getDatabase()
}

async function readLocalStore(): Promise<LocalStoreData> {
  try {
    const raw = await fs.readFile(LOCAL_DATA_PATH, 'utf8')
    const parsed = JSON.parse(raw) as Partial<LocalStoreData>
    return {
      products: Array.isArray(parsed.products) ? parsed.products : DEFAULT_PRODUCTS,
      coupons: Array.isArray(parsed.coupons) ? parsed.coupons : DEFAULT_COUPONS,
      settings: parsed.settings
        ? { ...DEFAULT_SETTINGS, ...parsed.settings }
        : DEFAULT_SETTINGS,
    }
  } catch {
    const initial: LocalStoreData = {
      products: DEFAULT_PRODUCTS,
      coupons: DEFAULT_COUPONS,
      settings: DEFAULT_SETTINGS,
    }
    await writeLocalStore(initial)
    return initial
  }
}

async function writeLocalStore(data: LocalStoreData): Promise<void> {
  await fs.mkdir(path.dirname(LOCAL_DATA_PATH), { recursive: true })
  await fs.writeFile(LOCAL_DATA_PATH, JSON.stringify(data, null, 2), 'utf8')
}

type DbProductRow = {
  id: string
  name: string
  sku: string
  active: boolean
  featured: boolean
  category: string
  color: string
  description: string
  price_cents: number
  sale_price_cents: number | null
  variants_json: ProductVariant[] | string
  photos_json: ProductPhoto[] | string
  sort_order: number
}

function mapProductRow(row: DbProductRow): Product {
  const variants =
    typeof row.variants_json === 'string'
      ? (JSON.parse(row.variants_json) as ProductVariant[])
      : Array.isArray(row.variants_json)
        ? row.variants_json
        : []
  const photos =
    typeof row.photos_json === 'string'
      ? (JSON.parse(row.photos_json) as ProductPhoto[])
      : Array.isArray(row.photos_json)
        ? row.photos_json
        : []

  return {
    id: row.id,
    name: row.name,
    sku: row.sku,
    active: Boolean(row.active),
    featured: Boolean(row.featured),
    category: row.category,
    color: row.color,
    description: row.description ?? '',
    priceCents: Number(row.price_cents),
    salePriceCents: row.sale_price_cents != null ? Number(row.sale_price_cents) : null,
    variants,
    photos,
    sortOrder: Number(row.sort_order ?? 0),
  }
}

type DbCouponRow = {
  id: string
  code: string
  percent: number
  active: boolean
  expires_at: string | Date | null
}

function mapCouponRow(row: DbCouponRow): Coupon {
  return {
    id: row.id,
    code: row.code,
    percent: Number(row.percent),
    active: Boolean(row.active),
    expiresAt: row.expires_at ? new Date(row.expires_at).toISOString() : null,
  }
}

type DbSettingsRow = {
  store_name: string
  whatsapp_number: string
  instagram_handle: string
  announcement_bar: string
  hero_eyebrow: string
  hero_title: string
  hero_highlight: string
  hero_subtitle: string
  hero_badge: string
  hero_image_url: string
  logo_url: string
  checkout_note: string
  origin_zip?: string | null
  item_weight_grams?: number | null
  free_shipping_min_cents?: number | null
}

function mapSettingsRow(row: DbSettingsRow): StoreSettings {
  return {
    storeName: row.store_name,
    whatsappNumber: row.whatsapp_number,
    instagramHandle: row.instagram_handle,
    announcementBar: row.announcement_bar,
    heroEyebrow: row.hero_eyebrow,
    heroTitle: row.hero_title,
    heroHighlight: row.hero_highlight,
    heroSubtitle: row.hero_subtitle,
    heroBadge: row.hero_badge,
    heroImageUrl: row.hero_image_url,
    logoUrl: row.logo_url,
    checkoutNote: row.checkout_note,
    originZip: row.origin_zip ?? DEFAULT_SETTINGS.originZip,
    itemWeightGrams: Number(row.item_weight_grams ?? DEFAULT_SETTINGS.itemWeightGrams),
    freeShippingMinCents: Number(
      row.free_shipping_min_cents ?? DEFAULT_SETTINGS.freeShippingMinCents,
    ),
  }
}

export async function listProducts(options?: { onlyActive?: boolean }): Promise<Product[]> {
  const onlyActive = options?.onlyActive ?? false

  if (hasNetlifyDatabase()) {
    const db = getNetlifyDb()
    const rows = onlyActive
      ? await db.sql<DbProductRow>`
          SELECT id, name, sku, active, featured, category, color, description,
                 price_cents, sale_price_cents, variants_json, photos_json, sort_order
          FROM products
          WHERE active = TRUE
          ORDER BY sort_order ASC, created_at DESC
        `
      : await db.sql<DbProductRow>`
          SELECT id, name, sku, active, featured, category, color, description,
                 price_cents, sale_price_cents, variants_json, photos_json, sort_order
          FROM products
          ORDER BY sort_order ASC, created_at DESC
        `
    return rows.map(mapProductRow)
  }

  const store = await readLocalStore()
  const filtered = onlyActive ? store.products.filter((p) => p.active) : store.products
  return [...filtered].sort((a, b) => a.sortOrder - b.sortOrder)
}

export async function createProduct(input: ProductInput): Promise<Product> {
  const id = `prod-${crypto.randomUUID().slice(0, 8)}`
  const sortOrder = input.sortOrder ?? 100

  if (hasNetlifyDatabase()) {
    const db = getNetlifyDb()
    const variantsJson = JSON.stringify(input.variants)
    const photosJson = JSON.stringify(input.photos)
    const [row] = await db.sql<DbProductRow>`
      INSERT INTO products (
        id, name, sku, active, featured, category, color, description,
        price_cents, sale_price_cents, variants_json, photos_json, sort_order
      ) VALUES (
        ${id}, ${input.name}, ${input.sku}, ${input.active}, ${input.featured},
        ${input.category}, ${input.color}, ${input.description},
        ${input.priceCents}, ${input.salePriceCents},
        ${variantsJson}::jsonb, ${photosJson}::jsonb, ${sortOrder}
      )
      RETURNING id, name, sku, active, featured, category, color, description,
                price_cents, sale_price_cents, variants_json, photos_json, sort_order
    `
    return mapProductRow(row)
  }

  const store = await readLocalStore()
  if (store.products.some((p) => p.sku.toLowerCase() === input.sku.toLowerCase())) {
    throw new Error('Já existe um produto com esta referência (SKU).')
  }
  const created: Product = { ...input, id, sortOrder }
  store.products.push(created)
  await writeLocalStore(store)
  return created
}

export async function updateProduct(id: string, input: ProductInput): Promise<Product> {
  if (hasNetlifyDatabase()) {
    const db = getNetlifyDb()
    const variantsJson = JSON.stringify(input.variants)
    const photosJson = JSON.stringify(input.photos)
    const [row] = await db.sql<DbProductRow>`
      UPDATE products
      SET name = ${input.name},
          sku = ${input.sku},
          active = ${input.active},
          featured = ${input.featured},
          category = ${input.category},
          color = ${input.color},
          description = ${input.description},
          price_cents = ${input.priceCents},
          sale_price_cents = ${input.salePriceCents},
          variants_json = ${variantsJson}::jsonb,
          photos_json = ${photosJson}::jsonb,
          sort_order = COALESCE(${input.sortOrder ?? null}, sort_order),
          updated_at = NOW()
      WHERE id = ${id}
      RETURNING id, name, sku, active, featured, category, color, description,
                price_cents, sale_price_cents, variants_json, photos_json, sort_order
    `
    if (!row) throw new Error('Produto não encontrado.')
    return mapProductRow(row)
  }

  const store = await readLocalStore()
  const idx = store.products.findIndex((p) => p.id === id)
  if (idx === -1) throw new Error('Produto não encontrado.')
  if (
    store.products.some(
      (p) => p.id !== id && p.sku.toLowerCase() === input.sku.toLowerCase(),
    )
  ) {
    throw new Error('Já existe outro produto com esta referência (SKU).')
  }
  const updated: Product = {
    ...input,
    id,
    sortOrder: input.sortOrder ?? store.products[idx].sortOrder,
  }
  store.products[idx] = updated
  await writeLocalStore(store)
  return updated
}

export async function deleteProduct(id: string): Promise<void> {
  if (hasNetlifyDatabase()) {
    const db = getNetlifyDb()
    await db.sql`DELETE FROM products WHERE id = ${id}`
    return
  }

  const store = await readLocalStore()
  store.products = store.products.filter((p) => p.id !== id)
  await writeLocalStore(store)
}

export async function listCoupons(): Promise<Coupon[]> {
  if (hasNetlifyDatabase()) {
    const db = getNetlifyDb()
    const rows = await db.sql<DbCouponRow>`
      SELECT id, code, percent, active, expires_at
      FROM coupons
      ORDER BY created_at DESC
    `
    return rows.map(mapCouponRow)
  }

  const store = await readLocalStore()
  return [...store.coupons]
}

export async function findActiveCouponByCode(code: string): Promise<Coupon | null> {
  const normalized = code.trim().toUpperCase()
  if (!/^[A-Z0-9_-]{2,32}$/.test(normalized)) return null

  if (hasNetlifyDatabase()) {
    const db = getNetlifyDb()
    const [row] = await db.sql<DbCouponRow>`
      SELECT id, code, percent, active, expires_at
      FROM coupons
      WHERE code = ${normalized} AND active = TRUE
      LIMIT 1
    `
    if (!row) return null
    const coupon = mapCouponRow(row)
    if (coupon.expiresAt && Date.parse(coupon.expiresAt) <= Date.now()) return null
    return coupon
  }

  const store = await readLocalStore()
  const found = store.coupons.find(
    (c) => c.code.toUpperCase() === normalized && c.active,
  )
  if (!found) return null
  if (found.expiresAt && Date.parse(found.expiresAt) <= Date.now()) return null
  return found
}

export async function createCoupon(input: CouponInput): Promise<Coupon> {
  const id = `coupon-${crypto.randomUUID().slice(0, 8)}`
  const code = input.code.trim().toUpperCase()

  if (hasNetlifyDatabase()) {
    const db = getNetlifyDb()
    const [row] = await db.sql<DbCouponRow>`
      INSERT INTO coupons (id, code, percent, active, expires_at)
      VALUES (${id}, ${code}, ${input.percent}, ${input.active}, ${input.expiresAt})
      RETURNING id, code, percent, active, expires_at
    `
    return mapCouponRow(row)
  }

  const store = await readLocalStore()
  if (store.coupons.some((c) => c.code.toUpperCase() === code)) {
    throw new Error('Já existe um cupom com este código.')
  }
  const created: Coupon = { ...input, id, code }
  store.coupons.unshift(created)
  await writeLocalStore(store)
  return created
}

export async function updateCoupon(id: string, input: CouponInput): Promise<Coupon> {
  const code = input.code.trim().toUpperCase()

  if (hasNetlifyDatabase()) {
    const db = getNetlifyDb()
    const [row] = await db.sql<DbCouponRow>`
      UPDATE coupons
      SET code = ${code},
          percent = ${input.percent},
          active = ${input.active},
          expires_at = ${input.expiresAt},
          updated_at = NOW()
      WHERE id = ${id}
      RETURNING id, code, percent, active, expires_at
    `
    if (!row) throw new Error('Cupom não encontrado.')
    return mapCouponRow(row)
  }

  const store = await readLocalStore()
  const idx = store.coupons.findIndex((c) => c.id === id)
  if (idx === -1) throw new Error('Cupom não encontrado.')
  if (store.coupons.some((c) => c.id !== id && c.code.toUpperCase() === code)) {
    throw new Error('Já existe outro cupom com este código.')
  }
  const updated: Coupon = { ...input, id, code }
  store.coupons[idx] = updated
  await writeLocalStore(store)
  return updated
}

export async function deleteCoupon(id: string): Promise<void> {
  if (hasNetlifyDatabase()) {
    const db = getNetlifyDb()
    await db.sql`DELETE FROM coupons WHERE id = ${id}`
    return
  }

  const store = await readLocalStore()
  store.coupons = store.coupons.filter((c) => c.id !== id)
  await writeLocalStore(store)
}

export async function getStoreSettings(): Promise<StoreSettings> {
  if (hasNetlifyDatabase()) {
    const db = getNetlifyDb()
    const [row] = await db.sql<DbSettingsRow>`
      SELECT store_name, whatsapp_number, instagram_handle, announcement_bar,
             hero_eyebrow, hero_title, hero_highlight, hero_subtitle, hero_badge,
             hero_image_url, logo_url, checkout_note,
             origin_zip, item_weight_grams, free_shipping_min_cents
      FROM store_settings
      WHERE id = 1
      LIMIT 1
    `
    return row ? mapSettingsRow(row) : DEFAULT_SETTINGS
  }

  const store = await readLocalStore()
  return { ...DEFAULT_SETTINGS, ...store.settings }
}

export async function updateStoreSettings(input: StoreSettings): Promise<StoreSettings> {
  if (hasNetlifyDatabase()) {
    const db = getNetlifyDb()
    const [row] = await db.sql<DbSettingsRow>`
      INSERT INTO store_settings (
        id, store_name, whatsapp_number, instagram_handle, announcement_bar,
        hero_eyebrow, hero_title, hero_highlight, hero_subtitle, hero_badge,
        hero_image_url, logo_url, checkout_note,
        origin_zip, item_weight_grams, free_shipping_min_cents, updated_at
      ) VALUES (
        1, ${input.storeName}, ${input.whatsappNumber}, ${input.instagramHandle},
        ${input.announcementBar}, ${input.heroEyebrow}, ${input.heroTitle},
        ${input.heroHighlight}, ${input.heroSubtitle}, ${input.heroBadge},
        ${input.heroImageUrl}, ${input.logoUrl}, ${input.checkoutNote},
        ${input.originZip}, ${input.itemWeightGrams}, ${input.freeShippingMinCents}, NOW()
      )
      ON CONFLICT (id) DO UPDATE SET
        store_name = EXCLUDED.store_name,
        whatsapp_number = EXCLUDED.whatsapp_number,
        instagram_handle = EXCLUDED.instagram_handle,
        announcement_bar = EXCLUDED.announcement_bar,
        hero_eyebrow = EXCLUDED.hero_eyebrow,
        hero_title = EXCLUDED.hero_title,
        hero_highlight = EXCLUDED.hero_highlight,
        hero_subtitle = EXCLUDED.hero_subtitle,
        hero_badge = EXCLUDED.hero_badge,
        hero_image_url = EXCLUDED.hero_image_url,
        logo_url = EXCLUDED.logo_url,
        checkout_note = EXCLUDED.checkout_note,
        origin_zip = EXCLUDED.origin_zip,
        item_weight_grams = EXCLUDED.item_weight_grams,
        free_shipping_min_cents = EXCLUDED.free_shipping_min_cents,
        updated_at = NOW()
      RETURNING store_name, whatsapp_number, instagram_handle, announcement_bar,
                hero_eyebrow, hero_title, hero_highlight, hero_subtitle, hero_badge,
                hero_image_url, logo_url, checkout_note,
                origin_zip, item_weight_grams, free_shipping_min_cents
    `
    return mapSettingsRow(row)
  }

  const store = await readLocalStore()
  store.settings = { ...input }
  await writeLocalStore(store)
  return store.settings
}
