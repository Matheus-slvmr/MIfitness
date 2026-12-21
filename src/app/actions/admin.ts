'use server'

import {
  clearAdminSession,
  createAdminSession,
  isAdminAuthenticated,
  verifyPassword,
} from '@/lib/auth'
import { invalidateCatalog } from '@/lib/catalog-cache'
import {
  createCoupon,
  createProduct,
  deleteCoupon,
  deleteProduct,
  listProducts,
  updateCoupon,
  updateProduct,
  updateStoreSettings,
} from '@/lib/db'
import type { CouponInput, ProductInput, StoreSettings } from '@/lib/types'

type ActionResult<T = undefined> =
  | { ok: true; data?: T }
  | { ok: false; error: string }

async function requireAdmin(): Promise<boolean> {
  return isAdminAuthenticated()
}

export async function loginAdminAction(
  password: string,
  remember = true,
): Promise<ActionResult> {
  if (!verifyPassword(password)) {
    return { ok: false, error: 'Senha incorreta. Tente novamente.' }
  }
  await createAdminSession(remember)
  return { ok: true }
}

export async function logoutAdminAction(): Promise<ActionResult> {
  await clearAdminSession()
  return { ok: true }
}

export async function saveProductAction(
  id: string | null,
  input: ProductInput,
): Promise<ActionResult> {
  if (!(await requireAdmin())) {
    return { ok: false, error: 'Sessão expirada. Faça login novamente.' }
  }

  const name = input.name.trim()
  const sku = input.sku.trim().toUpperCase()
  const color = input.color.trim()
  const category = input.category.trim()
  const description = input.description.trim()

  if (!name) return { ok: false, error: 'Informe o nome da peça.' }
  if (!sku) return { ok: false, error: 'Informe a referência (SKU).' }
  if (!color) return { ok: false, error: 'Informe a cor da peça.' }
  if (!category) return { ok: false, error: 'Selecione uma categoria.' }
  if (!Number.isInteger(input.priceCents) || input.priceCents <= 0) {
    return { ok: false, error: 'Informe um preço válido maior que zero.' }
  }
  if (
    input.salePriceCents !== null &&
    (!Number.isInteger(input.salePriceCents) ||
      input.salePriceCents <= 0 ||
      input.salePriceCents >= input.priceCents)
  ) {
    return {
      ok: false,
      error: 'O preço promocional deve ser maior que zero e menor que o preço normal.',
    }
  }

  const variants = input.variants
    .map((v) => ({
      size: v.size.trim(),
      ...(v.color?.trim() ? { color: v.color.trim() } : {}),
      stock: Math.max(0, Math.min(10000, Math.floor(Number(v.stock) || 0))),
    }))
    .filter((v) => v.size.length > 0)

  if (variants.length === 0) {
    return { ok: false, error: 'Adicione pelo menos uma combinação de cor e tamanho.' }
  }
  const variantKeys = variants.map(
    (v) => `${(v.color ?? '').toLowerCase()}::${v.size.toLowerCase()}`,
  )
  if (new Set(variantKeys).size !== variants.length) {
    return { ok: false, error: 'Não repita a mesma combinação de cor e tamanho.' }
  }

  const photos = input.photos
    .map((p) => ({
      url: p.url.trim(),
      alt: (p.alt || name).trim(),
      ...(p.color?.trim() ? { color: p.color.trim() } : {}),
    }))
    .filter((p) => p.url.length > 0)

  if (photos.length === 0) {
    return { ok: false, error: 'Adicione pelo menos uma foto da peça.' }
  }

  const cleanInput: ProductInput = {
    name,
    sku,
    active: Boolean(input.active),
    featured: Boolean(input.featured),
    category,
    color,
    description,
    priceCents: input.priceCents,
    salePriceCents: input.salePriceCents,
    variants,
    photos,
    sortOrder: input.sortOrder,
  }

  try {
    if (id) {
      await updateProduct(id, cleanInput)
    } else {
      await createProduct(cleanInput)
    }
    invalidateCatalog()
    return { ok: true }
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : 'Erro ao salvar o produto.',
    }
  }
}

export async function toggleProductActiveAction(id: string): Promise<ActionResult> {
  if (!(await requireAdmin())) {
    return { ok: false, error: 'Sessão expirada. Faça login novamente.' }
  }

  try {
    const all = await listProducts({ onlyActive: false })
    const found = all.find((p) => p.id === id)
    if (!found) return { ok: false, error: 'Produto não encontrado.' }
    await updateProduct(id, {
      name: found.name,
      sku: found.sku,
      active: !found.active,
      featured: found.featured,
      category: found.category,
      color: found.color,
      description: found.description,
      priceCents: found.priceCents,
      salePriceCents: found.salePriceCents,
      variants: found.variants,
      photos: found.photos,
      sortOrder: found.sortOrder,
    })
    invalidateCatalog()
    return { ok: true }
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : 'Erro ao atualizar produto.',
    }
  }
}

export async function deleteProductAction(id: string): Promise<ActionResult> {
  if (!(await requireAdmin())) {
    return { ok: false, error: 'Sessão expirada. Faça login novamente.' }
  }

  try {
    await deleteProduct(id)
    invalidateCatalog()
    return { ok: true }
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : 'Erro ao excluir produto.',
    }
  }
}

export async function saveCouponAction(
  id: string | null,
  input: CouponInput,
): Promise<ActionResult> {
  if (!(await requireAdmin())) {
    return { ok: false, error: 'Sessão expirada. Faça login novamente.' }
  }

  const code = input.code.trim().toUpperCase()
  if (!/^[A-Z0-9_-]{2,32}$/.test(code)) {
    return {
      ok: false,
      error: 'O código deve ter entre 2 e 32 letras, números, hífen ou sublinhado.',
    }
  }
  const percent = Math.floor(Number(input.percent))
  if (!Number.isFinite(percent) || percent < 1 || percent > 100) {
    return { ok: false, error: 'O desconto deve ser entre 1% e 100%.' }
  }

  const expiresAt = input.expiresAt ? new Date(input.expiresAt).toISOString() : null

  try {
    if (id) {
      await updateCoupon(id, { code, percent, active: Boolean(input.active), expiresAt })
    } else {
      await createCoupon({ code, percent, active: Boolean(input.active), expiresAt })
    }
    return { ok: true }
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : 'Erro ao salvar cupom.',
    }
  }
}

export async function deleteCouponAction(id: string): Promise<ActionResult> {
  if (!(await requireAdmin())) {
    return { ok: false, error: 'Sessão expirada. Faça login novamente.' }
  }

  try {
    await deleteCoupon(id)
    return { ok: true }
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : 'Erro ao excluir cupom.',
    }
  }
}

export async function saveSettingsAction(
  input: StoreSettings,
): Promise<ActionResult> {
  if (!(await requireAdmin())) {
    return { ok: false, error: 'Sessão expirada. Faça login novamente.' }
  }

  const whatsapp = input.whatsappNumber.replace(/\D/g, '')
  if (whatsapp.length < 10) {
    return {
      ok: false,
      error: 'Informe o número completo do WhatsApp com DDI e DDD (ex.: 5562986365313).',
    }
  }

  const originZip = (input.originZip || '74000000').replace(/\D/g, '')
  if (originZip.length !== 8) {
    return {
      ok: false,
      error: 'Informe um CEP de origem válido com 8 dígitos (ex.: 74000000).',
    }
  }

  const clean: StoreSettings = {
    storeName: input.storeName.trim() || 'MI Fitness',
    whatsappNumber: whatsapp,
    instagramHandle: input.instagramHandle.trim().replace(/^@/, '') || 'mi.fitnesswear',
    announcementBar: input.announcementBar.trim(),
    heroEyebrow: input.heroEyebrow.trim() || 'Coleção Essencial',
    heroTitle: input.heroTitle.trim() || 'Movimento com',
    heroHighlight: input.heroHighlight.trim() || 'estilo.',
    heroSubtitle: input.heroSubtitle.trim(),
    heroBadge: input.heroBadge.trim(),
    heroImageUrl: input.heroImageUrl.trim() || '/editorial/campanha.jpeg',
    logoUrl: input.logoUrl.trim() || '/editorial/logo.jpeg',
    checkoutNote: input.checkoutNote.trim(),
    originZip,
    itemWeightGrams: Math.max(
      50,
      Math.min(5000, Math.round(Number(input.itemWeightGrams) || 300)),
    ),
    freeShippingMinCents: Math.max(
      0,
      Math.round(Number(input.freeShippingMinCents) || 0),
    ),
  }

  try {
    await updateStoreSettings(clean)
    invalidateCatalog()
    return { ok: true }
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : 'Erro ao salvar configurações.',
    }
  }
}
