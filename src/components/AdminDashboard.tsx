'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import {
  ArrowLeft,
  ArrowUp,
  Check,
  Eye,
  EyeOff,
  LogOut,
  Package,
  Pencil,
  Plus,
  Settings,
  Tag,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import {
  deleteCouponAction,
  deleteProductAction,
  logoutAdminAction,
  saveCouponAction,
  saveProductAction,
  saveSettingsAction,
  toggleProductActiveAction,
} from '@/app/actions/admin'
import {
  CATEGORIES,
  SIZES,
  type Coupon,
  type Product,
  type ProductPhoto,
  type ProductVariant,
  type StoreSettings,
} from '@/lib/types'
import { extractProductColors, getColorHex } from '@/lib/colors'

const formatBRL = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})
const money = (cents: number) => formatBRL.format(cents / 100)

function centsToInput(cents: number | null): string {
  if (cents === null) return ''
  return (cents / 100).toFixed(2).replace('.', ',')
}

function parseBRLToCents(raw: string): number | null {
  const cleaned = raw.trim().replace(/[R$\s.]/g, '').replace(',', '.')
  if (!cleaned) return null
  const num = Number(cleaned)
  if (!Number.isFinite(num) || num <= 0) return null
  return Math.round(num * 100)
}

type ProductFormState = {
  id: string | null
  name: string
  sku: string
  category: string
  color: string
  colors: string[]
  description: string
  price: string
  salePrice: string
  active: boolean
  featured: boolean
  variants: ProductVariant[]
  photos: ProductPhoto[]
}

function emptyProductForm(): ProductFormState {
  return {
    id: null,
    name: '',
    sku: '',
    category: CATEGORIES[0],
    color: 'Preto',
    colors: ['Preto'],
    description: '',
    price: '',
    salePrice: '',
    active: true,
    featured: false,
    variants: [
      { color: 'Preto', size: 'P', stock: 1 },
      { color: 'Preto', size: 'M', stock: 1 },
      { color: 'Preto', size: 'G', stock: 1 },
    ],
    photos: [],
  }
}

function productToForm(p: Product): ProductFormState {
  const colors = extractProductColors(p.color, p.variants, p.photos)
  const fallbackColor = colors[0] || p.color || 'Única'
  return {
    id: p.id,
    name: p.name,
    sku: p.sku,
    category: p.category,
    color: colors.length ? colors.join(', ') : p.color,
    colors: colors.length ? colors : [fallbackColor],
    description: p.description,
    price: centsToInput(p.priceCents),
    salePrice: centsToInput(p.salePriceCents),
    active: p.active,
    featured: p.featured,
    variants: p.variants.map((v) => ({
      ...v,
      color: v.color || fallbackColor,
    })),
    photos: p.photos.map((ph) => ({ ...ph })),
  }
}

export default function AdminDashboard({
  initialProducts,
  initialCoupons,
  initialSettings,
  isDefaultPassword,
}: {
  initialProducts: Product[]
  initialCoupons: Coupon[]
  initialSettings: StoreSettings
  isDefaultPassword: boolean
}) {
  const router = useRouter()
  const [tab, setTab] = useState<'products' | 'coupons' | 'settings'>('products')
  const [search, setSearch] = useState('')
  const [toast, setToast] = useState('')
  const [errorBanner, setErrorBanner] = useState('')
  const [pending, startTransition] = useTransition()

  // Product modal state
  const [productForm, setProductForm] = useState<ProductFormState | null>(null)
  const [newColorInput, setNewColorInput] = useState('')
  const [photoUrlInput, setPhotoUrlInput] = useState('')
  const [uploading, setUploading] = useState(false)

  // Coupon form state
  const [editingCouponId, setEditingCouponId] = useState<string | null>(null)
  const [couponCode, setCouponCode] = useState('')
  const [couponPercent, setCouponPercent] = useState('10')
  const [couponActive, setCouponActive] = useState(true)
  const [couponExpires, setCouponExpires] = useState('')

  // Settings form state
  const [settingsForm, setSettingsForm] =
    useState<StoreSettings>(initialSettings)

  function showToast(msg: string) {
    setErrorBanner('')
    setToast(msg)
    setTimeout(() => setToast(''), 4000)
  }

  function showError(msg: string) {
    setToast('')
    setErrorBanner(msg)
  }

  async function uploadImageFile(file: File): Promise<string | null> {
    setUploading(true)
    setErrorBanner('')
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: fd,
      })
      const data = (await res.json()) as { url?: string; error?: string }
      if (!res.ok || !data.url) {
        showError(data.error || 'Erro ao enviar imagem.')
        return null
      }
      return data.url
    } catch {
      showError('Falha de rede ao enviar a imagem.')
      return null
    } finally {
      setUploading(false)
    }
  }

  function handleLogout() {
    startTransition(async () => {
      await logoutAdminAction()
      router.refresh()
    })
  }

  function handleSaveProduct(e: React.FormEvent) {
    e.preventDefault()
    if (!productForm) return
    const priceCents = parseBRLToCents(productForm.price)
    if (!priceCents) {
      showError('Informe um preço normal válido (ex.: 169,90).')
      return
    }
    const salePriceCents = productForm.salePrice.trim()
      ? parseBRLToCents(productForm.salePrice)
      : null
    if (productForm.salePrice.trim() && !salePriceCents) {
      showError('Preço promocional inválido.')
      return
    }

    startTransition(async () => {
      const colorSummary =
        productForm.colors.length > 0
          ? productForm.colors.join(', ')
          : productForm.color
      const result = await saveProductAction(productForm.id, {
        name: productForm.name,
        sku: productForm.sku,
        category: productForm.category,
        color: colorSummary,
        description: productForm.description,
        priceCents,
        salePriceCents,
        active: productForm.active,
        featured: productForm.featured,
        variants: productForm.variants,
        photos: productForm.photos,
      })
      if (!result.ok) {
        showError(result.error)
        return
      }
      setProductForm(null)
      showToast(
        productForm.id
          ? 'Produto atualizado na vitrine!'
          : 'Produto cadastrado com sucesso!',
      )
      router.refresh()
    })
  }

  function handleToggleActive(id: string) {
    startTransition(async () => {
      const result = await toggleProductActiveAction(id)
      if (!result.ok) {
        showError(result.error)
        return
      }
      showToast('Visibilidade do produto atualizada.')
      router.refresh()
    })
  }

  function handleDeleteProduct(p: Product) {
    if (!window.confirm(`Excluir "${p.name}" permanentemente?`)) return
    startTransition(async () => {
      const result = await deleteProductAction(p.id)
      if (!result.ok) {
        showError(result.error)
        return
      }
      showToast('Produto excluído.')
      router.refresh()
    })
  }

  function handleSaveCoupon(e: React.FormEvent) {
    e.preventDefault()
    startTransition(async () => {
      const result = await saveCouponAction(editingCouponId, {
        code: couponCode,
        percent: Number(couponPercent),
        active: couponActive,
        expiresAt: couponExpires ? new Date(couponExpires).toISOString() : null,
      })
      if (!result.ok) {
        showError(result.error)
        return
      }
      setEditingCouponId(null)
      setCouponCode('')
      setCouponPercent('10')
      setCouponActive(true)
      setCouponExpires('')
      showToast('Cupom salvo com sucesso!')
      router.refresh()
    })
  }

  function startEditCoupon(c: Coupon) {
    setEditingCouponId(c.id)
    setCouponCode(c.code)
    setCouponPercent(String(c.percent))
    setCouponActive(c.active)
    setCouponExpires(c.expiresAt ? c.expiresAt.slice(0, 10) : '')
  }

  function handleDeleteCoupon(c: Coupon) {
    if (!window.confirm(`Excluir o cupom "${c.code}"?`)) return
    startTransition(async () => {
      const result = await deleteCouponAction(c.id)
      if (!result.ok) {
        showError(result.error)
        return
      }
      showToast('Cupom excluído.')
      router.refresh()
    })
  }

  function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault()
    startTransition(async () => {
      const result = await saveSettingsAction(settingsForm)
      if (!result.ok) {
        showError(result.error)
        return
      }
      showToast('Configurações da loja atualizadas!')
      router.refresh()
    })
  }

  const filteredProducts = initialProducts.filter((p) => {
    const q = search.trim().toLowerCase()
    if (!q) return true
    return `${p.name} ${p.sku} ${p.category} ${p.color}`.toLowerCase().includes(q)
  })

  const activeCount = initialProducts.filter((p) => p.active).length
  const saleCount = initialProducts.filter(
    (p) => p.salePriceCents !== null && p.salePriceCents < p.priceCents,
  ).length
  const outOfStockCount = initialProducts.filter(
    (p) => !p.variants.some((v) => v.stock > 0),
  ).length

  return (
    <div className="min-h-screen bg-ivory text-ink">
      <header className="sticky top-0 z-20 border-b border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="relative size-10 overflow-hidden rounded-full border border-line bg-rosewood">
              <Image
                src={settingsForm.logoUrl || '/editorial/logo.jpeg'}
                alt="MI Fitness"
                fill
                sizes="40px"
                className="object-cover"
              />
            </div>
            <div>
              <p className="font-editorial text-xl leading-none">
                {settingsForm.storeName}
              </p>
              <p className="text-xs text-muted">Painel da loja</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="inline-flex min-h-10 items-center gap-1.5 border border-line bg-ivory px-3 text-sm font-medium hover:bg-rosewood"
            >
              <ArrowLeft className="size-4" /> Voltar à loja
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              disabled={pending}
              className="inline-flex min-h-10 items-center gap-1.5 border border-line px-3 text-sm font-medium text-muted hover:bg-rosewood hover:text-ink"
            >
              <LogOut className="size-4" /> Sair
            </button>
          </div>
        </div>

        <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto border-t border-line px-4 sm:px-6">
          {(
            [
              ['products', 'Produtos', Package],
              ['coupons', 'Cupons', Tag],
              ['settings', 'Configurações da Loja', Settings],
            ] as const
          ).map(([key, label, IconComp]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setTab(key)
                setErrorBanner('')
              }}
              className={`inline-flex min-h-12 shrink-0 items-center gap-2 border-b-2 px-4 text-sm font-semibold transition-colors ${
                tab === key
                  ? 'border-clay text-clay'
                  : 'border-transparent text-muted hover:text-ink'
              }`}
            >
              <IconComp className="size-4" />
              {label}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {toast && (
          <div
            role="status"
            className="mb-5 flex items-center gap-2 border border-[#9ab39d] bg-[#eef6ef] px-4 py-3 text-sm font-medium text-[#214b26]"
          >
            <Check className="size-4 shrink-0" /> {toast}
          </div>
        )}

        {errorBanner && (
          <div
            role="alert"
            className="mb-5 border border-[#c98b7b] bg-[#f9ece8] px-4 py-3 text-sm text-[#7a2e1f]"
          >
            {errorBanner}
          </div>
        )}

        {tab === 'products' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="border border-line bg-white p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                  Total de peças
                </p>
                <p className="mt-1 font-editorial text-3xl">
                  {initialProducts.length}
                </p>
              </div>
              <div className="border border-line bg-white p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                  Na vitrine
                </p>
                <p className="mt-1 font-editorial text-3xl">{activeCount}</p>
              </div>
              <div className="border border-line bg-white p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                  Em promoção
                </p>
                <p className="mt-1 font-editorial text-3xl text-clay">
                  {saleCount}
                </p>
              </div>
              <div className="border border-line bg-white p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                  Sem estoque
                </p>
                <p className="mt-1 font-editorial text-3xl">{outOfStockCount}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar por nome, referência, cor ou categoria..."
                className="min-h-11 w-full max-w-md border border-line bg-white px-3 text-sm"
              />
              <button
                type="button"
                onClick={() => {
                  setErrorBanner('')
                  setProductForm(emptyProductForm())
                }}
                className="inline-flex min-h-11 items-center gap-2 bg-clay px-5 text-sm font-semibold text-white hover:bg-ink"
              >
                <Plus className="size-4" /> Nova peça
              </button>
            </div>

            <div className="divide-y divide-line border border-line bg-white">
              {filteredProducts.length === 0 ? (
                <div className="p-10 text-center text-sm text-muted">
                  Nenhuma peça encontrada.
                </div>
              ) : (
                filteredProducts.map((p) => {
                  const totalStock = p.variants.reduce(
                    (sum, v) => sum + v.stock,
                    0,
                  )
                  return (
                    <div
                      key={p.id}
                      className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-start gap-3.5">
                        <div className="relative h-20 w-16 shrink-0 overflow-hidden bg-rosewood">
                          {p.photos[0]?.url ? (
                            <Image
                              src={p.photos[0].url}
                              alt={p.name}
                              fill
                              sizes="64px"
                              className="object-cover"
                            />
                          ) : null}
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-semibold">{p.name}</h3>
                            <span className="bg-ivory px-2 py-0.5 text-xs text-muted">
                              {p.sku}
                            </span>
                            {!p.active && (
                              <span className="bg-rosewood px-2 py-0.5 text-xs font-semibold text-muted">
                                Oculto
                              </span>
                            )}
                            {p.salePriceCents !== null && (
                              <span className="bg-clay px-2 py-0.5 text-xs font-semibold text-white">
                                Oferta
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-sm text-muted">
                            {p.category} · {p.color}
                          </p>
                          <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                            <span className="font-bold">
                              {money(p.salePriceCents ?? p.priceCents)}{' '}
                              {p.salePriceCents !== null && (
                                <del className="ml-1 font-normal text-muted">
                                  {money(p.priceCents)}
                                </del>
                              )}
                            </span>
                            <span className="text-muted">
                              Estoque ({totalStock}):{' '}
                              {p.variants
                                .map((v) =>
                                  v.color
                                    ? `${v.color} ${v.size}:${v.stock}`
                                    : `${v.size}:${v.stock}`,
                                )
                                .join(' · ')}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={pending}
                          onClick={() => handleToggleActive(p.id)}
                          className="inline-flex min-h-10 items-center gap-1.5 border border-line bg-ivory px-3 text-xs font-semibold hover:bg-rosewood"
                        >
                          {p.active ? (
                            <>
                              <Eye className="size-3.5" /> Visível
                            </>
                          ) : (
                            <>
                              <EyeOff className="size-3.5" /> Oculto
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setErrorBanner('')
                            setProductForm(productToForm(p))
                          }}
                          className="inline-flex min-h-10 items-center gap-1.5 border border-line bg-white px-3 text-xs font-semibold hover:bg-rosewood"
                        >
                          <Pencil className="size-3.5" /> Editar
                        </button>
                        <button
                          type="button"
                          disabled={pending}
                          onClick={() => handleDeleteProduct(p)}
                          className="inline-flex min-h-10 items-center gap-1.5 border border-line bg-white px-3 text-xs font-semibold text-[#8c3221] hover:bg-[#f9ece8]"
                        >
                          <Trash2 className="size-3.5" /> Excluir
                        </button>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </div>
        )}

        {tab === 'coupons' && (
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => setTab('products')}
              className="inline-flex min-h-10 items-center gap-1.5 border border-line bg-white px-3 text-xs font-semibold hover:bg-rosewood"
            >
              <ArrowLeft className="size-3.5" /> Voltar para Produtos
            </button>
            <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
            <form
              onSubmit={handleSaveCoupon}
              className="h-fit space-y-4 border border-line bg-white p-5"
            >
              <h2 className="font-editorial text-2xl">
                {editingCouponId ? 'Editar cupom' : 'Novo cupom'}
              </h2>
              <div>
                <label className="block text-sm font-semibold">Código</label>
                <input
                  required
                  maxLength={32}
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="Ex.: BEMVINDA10"
                  className="mt-1 min-h-11 w-full border border-line bg-ivory px-3 text-sm uppercase"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold">
                  Desconto (%)
                </label>
                <input
                  required
                  type="number"
                  min={1}
                  max={100}
                  value={couponPercent}
                  onChange={(e) => setCouponPercent(e.target.value)}
                  className="mt-1 min-h-11 w-full border border-line bg-ivory px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold">
                  Válido até (opcional)
                </label>
                <input
                  type="date"
                  value={couponExpires}
                  onChange={(e) => setCouponExpires(e.target.value)}
                  className="mt-1 min-h-11 w-full border border-line bg-ivory px-3 text-sm"
                />
              </div>
              <label className="flex items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={couponActive}
                  onChange={(e) => setCouponActive(e.target.checked)}
                  className="size-4 accent-clay"
                />
                Cupom ativo na loja
              </label>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={pending}
                  className="inline-flex min-h-11 flex-1 items-center justify-center bg-clay px-4 text-sm font-semibold text-white hover:bg-ink"
                >
                  {editingCouponId ? 'Salvar alterações' : 'Criar cupom'}
                </button>
                {editingCouponId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCouponId(null)
                      setCouponCode('')
                      setCouponPercent('10')
                      setCouponActive(true)
                      setCouponExpires('')
                    }}
                    className="min-h-11 border border-line px-4 text-sm font-semibold hover:bg-rosewood"
                  >
                    Cancelar
                  </button>
                )}
              </div>
            </form>

            <div className="divide-y divide-line border border-line bg-white">
              {initialCoupons.length === 0 ? (
                <div className="p-10 text-center text-sm text-muted">
                  Nenhum cupom cadastrado ainda.
                </div>
              ) : (
                initialCoupons.map((c) => (
                  <div
                    key={c.id}
                    className="flex flex-wrap items-center justify-between gap-3 p-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-base font-bold">
                          {c.code}
                        </span>
                        <span className="bg-clay px-2 py-0.5 text-xs font-semibold text-white">
                          {c.percent}% OFF
                        </span>
                        {!c.active && (
                          <span className="bg-rosewood px-2 py-0.5 text-xs font-semibold text-muted">
                            Inativo
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-muted">
                        {c.expiresAt
                          ? `Expira em ${new Date(c.expiresAt).toLocaleDateString('pt-BR')}`
                          : 'Sem data de validade'}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => startEditCoupon(c)}
                        className="inline-flex min-h-10 items-center gap-1.5 border border-line px-3 text-xs font-semibold hover:bg-rosewood"
                      >
                        <Pencil className="size-3.5" /> Editar
                      </button>
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => handleDeleteCoupon(c)}
                        className="inline-flex min-h-10 items-center gap-1.5 border border-line px-3 text-xs font-semibold text-[#8c3221] hover:bg-[#f9ece8]"
                      >
                        <Trash2 className="size-3.5" /> Excluir
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
          </div>
        )}

        {tab === 'settings' && (
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => setTab('products')}
              className="inline-flex min-h-10 items-center gap-1.5 border border-line bg-white px-3 text-xs font-semibold hover:bg-rosewood"
            >
              <ArrowLeft className="size-3.5" /> Voltar para Produtos
            </button>
          <form
            onSubmit={handleSaveSettings}
            className="space-y-6 border border-line bg-white p-5 sm:p-7"
          >
            <div>
              <h2 className="font-editorial text-2xl">
                Configurações da Loja
              </h2>
              <p className="mt-1 text-sm text-muted">
                Altere o WhatsApp dos pedidos, Instagram, textos da capa, aviso
                do topo e fotos principais sem precisar mexer no código.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-semibold">
                  Nome da loja
                </label>
                <input
                  required
                  value={settingsForm.storeName}
                  onChange={(e) =>
                    setSettingsForm((s) => ({
                      ...s,
                      storeName: e.target.value,
                    }))
                  }
                  className="mt-1 min-h-11 w-full border border-line bg-ivory px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold">
                  WhatsApp (DDI + DDD + Número)
                </label>
                <input
                  required
                  value={settingsForm.whatsappNumber}
                  onChange={(e) =>
                    setSettingsForm((s) => ({
                      ...s,
                      whatsappNumber: e.target.value,
                    }))
                  }
                  placeholder="5562986365313"
                  className="mt-1 min-h-11 w-full border border-line bg-ivory px-3 text-sm"
                />
                <p className="mt-1 text-xs text-muted">
                  Link gerado:{' '}
                  <a
                    href={`https://wa.me/${settingsForm.whatsappNumber.replace(/\D/g, '')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="underline"
                  >
                    wa.me/{settingsForm.whatsappNumber.replace(/\D/g, '')}
                  </a>
                </p>
              </div>

              <div>
                <label className="block text-sm font-semibold">
                  Instagram (sem @)
                </label>
                <input
                  value={settingsForm.instagramHandle}
                  onChange={(e) =>
                    setSettingsForm((s) => ({
                      ...s,
                      instagramHandle: e.target.value,
                    }))
                  }
                  placeholder="mi.fitnesswear"
                  className="mt-1 min-h-11 w-full border border-line bg-ivory px-3 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold">
                  Barra de aviso superior
                </label>
                <input
                  value={settingsForm.announcementBar}
                  onChange={(e) =>
                    setSettingsForm((s) => ({
                      ...s,
                      announcementBar: e.target.value,
                    }))
                  }
                  placeholder="Moda fitness feminina · Pedidos pelo WhatsApp"
                  className="mt-1 min-h-11 w-full border border-line bg-ivory px-3 text-sm"
                />
              </div>
            </div>

            <hr className="border-line" />

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-semibold">
                  Subtítulo superior do banner
                </label>
                <input
                  value={settingsForm.heroEyebrow}
                  onChange={(e) =>
                    setSettingsForm((s) => ({
                      ...s,
                      heroEyebrow: e.target.value,
                    }))
                  }
                  className="mt-1 min-h-11 w-full border border-line bg-ivory px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold">
                  Selo na foto do banner
                </label>
                <input
                  value={settingsForm.heroBadge}
                  onChange={(e) =>
                    setSettingsForm((s) => ({
                      ...s,
                      heroBadge: e.target.value,
                    }))
                  }
                  className="mt-1 min-h-11 w-full border border-line bg-ivory px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold">
                  Título principal
                </label>
                <input
                  value={settingsForm.heroTitle}
                  onChange={(e) =>
                    setSettingsForm((s) => ({
                      ...s,
                      heroTitle: e.target.value,
                    }))
                  }
                  className="mt-1 min-h-11 w-full border border-line bg-ivory px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold">
                  Palavra em destaque (itálico)
                </label>
                <input
                  value={settingsForm.heroHighlight}
                  onChange={(e) =>
                    setSettingsForm((s) => ({
                      ...s,
                      heroHighlight: e.target.value,
                    }))
                  }
                  className="mt-1 min-h-11 w-full border border-line bg-ivory px-3 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-semibold">
                  Texto de apoio do banner
                </label>
                <textarea
                  rows={2}
                  value={settingsForm.heroSubtitle}
                  onChange={(e) =>
                    setSettingsForm((s) => ({
                      ...s,
                      heroSubtitle: e.target.value,
                    }))
                  }
                  className="mt-1 w-full border border-line bg-ivory p-3 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-semibold">
                  Aviso no rodapé da sacola
                </label>
                <input
                  value={settingsForm.checkoutNote}
                  onChange={(e) =>
                    setSettingsForm((s) => ({
                      ...s,
                      checkoutNote: e.target.value,
                    }))
                  }
                  className="mt-1 min-h-11 w-full border border-line bg-ivory px-3 text-sm"
                />
              </div>
            </div>

            <hr className="border-line" />

            <div>
              <h3 className="font-editorial text-xl">Frete e Envios (CEP)</h3>
              <p className="mt-1 text-xs text-muted">
                Usado no cálculo automático de frete por CEP (Melhor Envio ou
                Frenet).
              </p>
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-sm font-semibold">
                    CEP de origem da loja
                  </label>
                  <input
                    value={settingsForm.originZip}
                    onChange={(e) =>
                      setSettingsForm((s) => ({
                        ...s,
                        originZip: e.target.value.replace(/\D/g, '').slice(0, 8),
                      }))
                    }
                    placeholder="74000000"
                    className="mt-1 min-h-11 w-full border border-line bg-ivory px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold">
                    Peso médio por peça (g)
                  </label>
                  <input
                    type="number"
                    min={50}
                    max={5000}
                    value={settingsForm.itemWeightGrams}
                    onChange={(e) =>
                      setSettingsForm((s) => ({
                        ...s,
                        itemWeightGrams: Math.max(
                          50,
                          Number(e.target.value) || 300,
                        ),
                      }))
                    }
                    className="mt-1 min-h-11 w-full border border-line bg-ivory px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold">
                    Frete grátis acima de (R$)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="1"
                    value={Math.round((settingsForm.freeShippingMinCents || 0) / 100)}
                    onChange={(e) =>
                      setSettingsForm((s) => ({
                        ...s,
                        freeShippingMinCents: Math.max(
                          0,
                          Math.round((Number(e.target.value) || 0) * 100),
                        ),
                      }))
                    }
                    placeholder="0 = desativado"
                    className="mt-1 min-h-11 w-full border border-line bg-ivory px-3 text-sm"
                  />
                  <p className="mt-1 text-xs text-muted">
                    Deixe 0 para não oferecer frete grátis automático.
                  </p>
                </div>
              </div>
            </div>

            <hr className="border-line" />

            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-semibold">
                  Foto do banner principal
                </label>
                <div className="mt-2 flex items-center gap-3">
                  <div className="relative size-20 shrink-0 overflow-hidden border border-line bg-rosewood">
                    <Image
                      src={settingsForm.heroImageUrl}
                      alt="Banner"
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 space-y-2">
                    <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 border border-clay px-3 text-xs font-semibold hover:bg-rosewood">
                      <Upload className="size-3.5" />
                      {uploading ? 'Enviando...' : 'Trocar foto'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        disabled={uploading}
                        onChange={async (e) => {
                          const file = e.target.files?.[0]
                          if (!file) return
                          const url = await uploadImageFile(file)
                          if (url) {
                            setSettingsForm((s) => ({
                              ...s,
                              heroImageUrl: url,
                            }))
                          }
                          e.target.value = ''
                        }}
                      />
                    </label>
                    <input
                      value={settingsForm.heroImageUrl}
                      onChange={(e) =>
                        setSettingsForm((s) => ({
                          ...s,
                          heroImageUrl: e.target.value,
                        }))
                      }
                      className="min-h-9 w-full border border-line bg-ivory px-2 text-xs"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold">
                  Logo da loja
                </label>
                <div className="mt-2 flex items-center gap-3">
                  <div className="relative size-20 shrink-0 overflow-hidden rounded-full border border-line bg-rosewood">
                    <Image
                      src={settingsForm.logoUrl}
                      alt="Logo"
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 space-y-2">
                    <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 border border-clay px-3 text-xs font-semibold hover:bg-rosewood">
                      <Upload className="size-3.5" />
                      {uploading ? 'Enviando...' : 'Trocar logo'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        disabled={uploading}
                        onChange={async (e) => {
                          const file = e.target.files?.[0]
                          if (!file) return
                          const url = await uploadImageFile(file)
                          if (url) {
                            setSettingsForm((s) => ({ ...s, logoUrl: url }))
                          }
                          e.target.value = ''
                        }}
                      />
                    </label>
                    <input
                      value={settingsForm.logoUrl}
                      onChange={(e) =>
                        setSettingsForm((s) => ({
                          ...s,
                          logoUrl: e.target.value,
                        }))
                      }
                      className="min-h-9 w-full border border-line bg-ivory px-2 text-xs"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={pending || uploading}
                className="inline-flex min-h-12 items-center justify-center bg-clay px-7 text-sm font-semibold text-white hover:bg-ink"
              >
                {pending ? 'Salvando...' : 'Salvar configurações'}
              </button>
            </div>
          </form>
          </div>
        )}
      </main>

      {productForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#30201b]/50 p-3 sm:p-6"
          onClick={(e) => {
            if (e.target === e.currentTarget) setProductForm(null)
          }}
        >
          <div className="max-h-[92dvh] w-full max-w-2xl overflow-y-auto border border-line bg-ivory shadow-xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-ivory px-3 py-3 sm:px-5">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Voltar"
                  onClick={() => setProductForm(null)}
                  className="inline-flex size-10 items-center justify-center rounded-full hover:bg-rosewood"
                >
                  <ArrowLeft className="size-5" />
                </button>
                <h2 className="font-editorial text-xl sm:text-2xl">
                  {productForm.id ? 'Editar peça' : 'Nova peça'}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Fechar"
                onClick={() => setProductForm(null)}
                className="inline-flex size-10 items-center justify-center rounded-full hover:bg-rosewood"
              >
                <X className="size-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-5 p-5 sm:p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-semibold">
                    Nome da peça *
                  </label>
                  <input
                    required
                    value={productForm.name}
                    onChange={(e) =>
                      setProductForm((f) =>
                        f ? { ...f, name: e.target.value } : f,
                      )
                    }
                    placeholder="Ex.: Conjunto Essencial Short + Top"
                    className="mt-1 min-h-11 w-full border border-line bg-white px-3 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold">
                    Referência (SKU) *
                  </label>
                  <input
                    required
                    value={productForm.sku}
                    onChange={(e) =>
                      setProductForm((f) =>
                        f ? { ...f, sku: e.target.value.toUpperCase() } : f,
                      )
                    }
                    placeholder="Ex.: MI-005"
                    className="mt-1 min-h-11 w-full border border-line bg-white px-3 text-sm uppercase"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold">
                    Categoria *
                  </label>
                  <select
                    value={productForm.category}
                    onChange={(e) =>
                      setProductForm((f) =>
                        f ? { ...f, category: e.target.value } : f,
                      )
                    }
                    className="mt-1 min-h-11 w-full border border-line bg-white px-3 text-sm"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-sm font-semibold">
                    Cores disponíveis *
                  </label>
                  <div className="mt-1.5 flex flex-wrap gap-2">
                    {productForm.colors.map((c) => (
                      <span
                        key={c}
                        className="inline-flex items-center gap-2 border border-line bg-white px-2.5 py-1 text-xs font-semibold"
                      >
                        <span
                          className="size-3 rounded-full border border-black/15"
                          style={{ backgroundColor: getColorHex(c) }}
                        />
                        {c}
                        {productForm.colors.length > 1 && (
                          <button
                            type="button"
                            aria-label={`Remover cor ${c}`}
                            onClick={() =>
                              setProductForm((f) => {
                                if (!f) return f
                                const nextColors = f.colors.filter(
                                  (item) => item !== c,
                                )
                                return {
                                  ...f,
                                  colors: nextColors,
                                  color: nextColors.join(', '),
                                  photos: f.photos.map((ph) =>
                                    ph.color === c
                                      ? { ...ph, color: undefined }
                                      : ph,
                                  ),
                                }
                              })
                            }
                            className="text-muted hover:text-[#8c3221]"
                          >
                            ×
                          </button>
                        )}
                      </span>
                    ))}
                  </div>
                  <div className="mt-2 flex gap-2">
                    <input
                      value={newColorInput}
                      onChange={(e) => setNewColorInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          const clean = newColorInput.trim()
                          if (!clean) return
                          setProductForm((f) => {
                            if (!f || f.colors.includes(clean)) return f
                            const nextColors = [...f.colors, clean]
                            return {
                              ...f,
                              colors: nextColors,
                              color: nextColors.join(', '),
                            }
                          })
                          setNewColorInput('')
                        }
                      }}
                      placeholder="Adicionar nova cor (ex.: Preto, Roxo, Azul Marinho)"
                      className="min-h-10 flex-1 border border-line bg-white px-3 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const clean = newColorInput.trim()
                        if (!clean) return
                        setProductForm((f) => {
                          if (!f || f.colors.includes(clean)) return f
                          const nextColors = [...f.colors, clean]
                          return {
                            ...f,
                            colors: nextColors,
                            color: nextColors.join(', '),
                          }
                        })
                        setNewColorInput('')
                      }}
                      className="min-h-10 border border-line bg-white px-3 text-xs font-semibold hover:bg-rosewood"
                    >
                      + Cor
                    </button>
                  </div>
                </div>

                <div className="sm:col-span-2 flex flex-wrap items-center gap-5 pt-1">
                  <label className="flex items-center gap-2 text-sm font-medium">
                    <input
                      type="checkbox"
                      checked={productForm.active}
                      onChange={(e) =>
                        setProductForm((f) =>
                          f ? { ...f, active: e.target.checked } : f,
                        )
                      }
                      className="size-4 accent-clay"
                    />
                    Exibir na loja
                  </label>
                  <label className="flex items-center gap-2 text-sm font-medium">
                    <input
                      type="checkbox"
                      checked={productForm.featured}
                      onChange={(e) =>
                        setProductForm((f) =>
                          f ? { ...f, featured: e.target.checked } : f,
                        )
                      }
                      className="size-4 accent-clay"
                    />
                    Selo de novidade
                  </label>
                </div>

                <div>
                  <label className="block text-sm font-semibold">
                    Preço normal (R$) *
                  </label>
                  <input
                    required
                    value={productForm.price}
                    onChange={(e) =>
                      setProductForm((f) =>
                        f ? { ...f, price: e.target.value } : f,
                      )
                    }
                    placeholder="Ex.: 189,90"
                    className="mt-1 min-h-11 w-full border border-line bg-white px-3 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold">
                    Preço promocional (R$) — opcional
                  </label>
                  <input
                    value={productForm.salePrice}
                    onChange={(e) =>
                      setProductForm((f) =>
                        f ? { ...f, salePrice: e.target.value } : f,
                      )
                    }
                    placeholder="Ex.: 159,90"
                    className="mt-1 min-h-11 w-full border border-line bg-white px-3 text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-sm font-semibold">
                    Descrição
                  </label>
                  <textarea
                    rows={3}
                    value={productForm.description}
                    onChange={(e) =>
                      setProductForm((f) =>
                        f ? { ...f, description: e.target.value } : f,
                      )
                    }
                    placeholder="Tecido, modelagem, compressão, detalhes..."
                    className="mt-1 w-full border border-line bg-white p-3 text-sm"
                  />
                </div>
              </div>

              <div className="border-t border-line pt-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold">Fotos da peça *</p>
                  <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 bg-clay px-3.5 text-xs font-semibold text-white hover:bg-ink">
                    <Upload className="size-3.5" />
                    {uploading ? 'Enviando...' : 'Enviar foto(s)'}
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      disabled={uploading}
                      onChange={async (e) => {
                        const files = Array.from(e.target.files ?? [])
                        for (const file of files) {
                          const url = await uploadImageFile(file)
                          if (url) {
                            setProductForm((f) =>
                              f
                                ? {
                                    ...f,
                                    photos: [
                                      ...f.photos,
                                      { url, alt: f.name || 'Foto da peça' },
                                    ],
                                  }
                                : f,
                            )
                          }
                        }
                        e.target.value = ''
                      }}
                    />
                  </label>
                </div>

                <div className="mt-2 flex gap-2">
                  <input
                    value={photoUrlInput}
                    onChange={(e) => setPhotoUrlInput(e.target.value)}
                    placeholder="Ou cole a URL de uma imagem (ex.: /editorial/campanha.jpeg)"
                    className="min-h-10 flex-1 border border-line bg-white px-3 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const url = photoUrlInput.trim()
                      if (!url) return
                      setProductForm((f) =>
                        f
                          ? {
                              ...f,
                              photos: [
                                ...f.photos,
                                { url, alt: f.name || 'Foto da peça' },
                              ],
                            }
                          : f,
                      )
                      setPhotoUrlInput('')
                    }}
                    className="min-h-10 border border-line bg-white px-3 text-xs font-semibold hover:bg-rosewood"
                  >
                    Adicionar URL
                  </button>
                </div>

                {productForm.photos.length > 0 && (
                  <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4">
                    {productForm.photos.map((ph, idx) => (
                      <div
                        key={`${ph.url}-${idx}`}
                        className="relative overflow-hidden border border-line bg-rosewood"
                      >
                        <div className="relative aspect-[3/4]">
                          <Image
                            src={ph.url}
                            alt={ph.alt}
                            fill
                            sizes="120px"
                            className="object-cover"
                          />
                        </div>
                        <div className="border-t border-line bg-ivory p-1.5">
                          <label className="sr-only">Cor desta foto</label>
                          <select
                            value={ph.color ?? ''}
                            onChange={(e) =>
                              setProductForm((f) => {
                                if (!f) return f
                                const next = [...f.photos]
                                next[idx] = {
                                  ...next[idx],
                                  color: e.target.value || undefined,
                                }
                                return { ...f, photos: next }
                              })
                            }
                            className="w-full border border-line bg-white px-1.5 py-1 text-[11px] font-medium text-ink"
                          >
                            <option value="">Todas as cores</option>
                            {productForm.colors.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="flex items-center justify-between bg-white px-1.5 py-1 text-[11px]">
                          {idx === 0 ? (
                            <span className="font-bold text-clay">Capa</span>
                          ) : (
                            <button
                              type="button"
                              title="Definir como capa"
                              onClick={() =>
                                setProductForm((f) => {
                                  if (!f) return f
                                  const next = [...f.photos]
                                  const [picked] = next.splice(idx, 1)
                                  next.unshift(picked)
                                  return { ...f, photos: next }
                                })
                              }
                              className="inline-flex items-center gap-0.5 text-muted hover:text-ink"
                            >
                              <ArrowUp className="size-3" /> Capa
                            </button>
                          )}
                          <button
                            type="button"
                            aria-label="Remover foto"
                            onClick={() =>
                              setProductForm((f) =>
                                f
                                  ? {
                                      ...f,
                                      photos: f.photos.filter(
                                        (_, i) => i !== idx,
                                      ),
                                    }
                                  : f,
                              )
                            }
                            className="text-[#8c3221] hover:underline"
                          >
                            Remover
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="border-t border-line pt-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold">
                    Estoque por cor e tamanho *
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      const defaultColor = productForm.colors[0] || 'Única'
                      const used = new Set(
                        productForm.variants.map(
                          (v) => `${v.color ?? ''}::${v.size}`,
                        ),
                      )
                      let chosenColor = defaultColor
                      let chosenSize: string = SIZES[1]
                      outer: for (const c of productForm.colors) {
                        for (const s of SIZES) {
                          if (!used.has(`${c}::${s}`)) {
                            chosenColor = c
                            chosenSize = s
                            break outer
                          }
                        }
                      }
                      setProductForm((f) =>
                        f
                          ? {
                              ...f,
                              variants: [
                                ...f.variants,
                                {
                                  color: chosenColor,
                                  size: chosenSize,
                                  stock: 1,
                                },
                              ],
                            }
                          : f,
                      )
                    }}
                    className="inline-flex min-h-9 items-center gap-1 border border-line bg-white px-3 text-xs font-semibold hover:bg-rosewood"
                  >
                    <Plus className="size-3.5" /> Cor / Tamanho
                  </button>
                </div>

                <div className="mt-3 space-y-2">
                  {productForm.variants.map((v, idx) => (
                    <div key={idx} className="flex flex-wrap items-center gap-2">
                      <select
                        value={v.color ?? productForm.colors[0] ?? ''}
                        onChange={(e) =>
                          setProductForm((f) => {
                            if (!f) return f
                            const next = [...f.variants]
                            next[idx] = { ...next[idx], color: e.target.value }
                            return { ...f, variants: next }
                          })
                        }
                        className="min-h-10 min-w-[140px] flex-1 border border-line bg-white px-2 text-sm font-medium"
                      >
                        {productForm.colors.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                      <select
                        value={v.size}
                        onChange={(e) =>
                          setProductForm((f) => {
                            if (!f) return f
                            const next = [...f.variants]
                            next[idx] = { ...next[idx], size: e.target.value }
                            return { ...f, variants: next }
                          })
                        }
                        className="min-h-10 w-24 border border-line bg-white px-2 text-sm font-semibold"
                      >
                        {SIZES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min={0}
                        max={10000}
                        value={v.stock}
                        onChange={(e) =>
                          setProductForm((f) => {
                            if (!f) return f
                            const next = [...f.variants]
                            next[idx] = {
                              ...next[idx],
                              stock: Math.max(0, Number(e.target.value) || 0),
                            }
                            return { ...f, variants: next }
                          })
                        }
                        className="min-h-10 w-24 border border-line bg-white px-3 text-sm"
                      />
                      <span className="text-xs text-muted">unid.</span>
                      {productForm.variants.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setProductForm((f) =>
                              f
                                ? {
                                    ...f,
                                    variants: f.variants.filter(
                                      (_, i) => i !== idx,
                                    ),
                                  }
                                : f,
                            )
                          }
                          className="ml-auto text-xs text-[#8c3221] hover:underline"
                        >
                          Remover
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-4">
                <button
                  type="button"
                  onClick={() => setProductForm(null)}
                  className="min-h-11 border border-line bg-white px-5 text-sm font-semibold hover:bg-rosewood"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={pending || uploading}
                  className="min-h-11 bg-clay px-6 text-sm font-semibold text-white hover:bg-ink"
                >
                  {pending ? 'Salvando...' : 'Salvar peça'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
