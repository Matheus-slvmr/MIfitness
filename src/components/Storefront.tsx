'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { checkCoupon } from '@/app/actions/coupon'
import {
  extractProductColors,
  getColorHex,
  normalizeColorKey,
} from '@/lib/colors'
import type { ShippingOption, StoreSettings } from '@/lib/types'

type Photo = { url: string; alt: string; color?: string }
type StorefrontVariant = { size: string; color?: string; stock: number }
type StorefrontProduct = {
  id: string
  sku: string
  name: string
  color: string
  category: string
  description?: string | null
  featured: boolean
  price: number
  sale: number | null
  sizes: StorefrontVariant[]
  photos: Photo[]
}
type Line = { id: string; color: string; size: string; qty: number }
type DeliveryMode = 'entrega' | 'retirada'
type PaymentMethod = 'Pix' | 'Cartão' | 'Dinheiro'

type CustomerDetails = {
  name: string
  deliveryMode: DeliveryMode
  zip: string
  address: string
  paymentMethod: PaymentMethod
  notes: string
}

const DEFAULT_CUSTOMER: CustomerDetails = {
  name: '',
  deliveryMode: 'entrega',
  zip: '',
  address: '',
  paymentMethod: 'Pix',
  notes: '',
}

function formatZipInput(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 8)
  if (digits.length <= 5) return digits
  return `${digits.slice(0, 5)}-${digits.slice(5)}`
}

const format = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})
const money = (cents: number) => format.format(cents / 100)
const effectivePrice = (product: StorefrontProduct) =>
  product.sale ?? product.price

const iconPaths = {
  bag: 'M5 8h14l1 13H4L5 8Zm4 2V6a3 3 0 0 1 6 0v4',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  arrowLeft: 'M20 12H5m6-6-6 6 6 6',
  search: 'M15.5 15.5 21 21M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z',
  close: 'm6 6 12 12M18 6 6 18',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  insta:
    'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Zm9 9a4 4 0 1 0-8 0 4 4 0 0 0 8 0Zm1-5h.01',
  chat: 'M4 17a9 9 0 1 1 4 4l-5 1 1-5Zm4-7h8m-8 4h5',
  spark: 'M12 2c0 7 3 10 10 10-7 0-10 3-10 10 0-7-3-10-10-10 7 0 10-3 10-10Z',
  shirt: 'm8 4-5 3-2 4 4 2 2-2v9h10v-9l2 2 4-2-2-4-5-3a4 4 0 0 1-8 0Z',
}

function Icon({
  name,
  size = 20,
}: {
  name: keyof typeof iconPaths
  size?: number
}) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.45"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={iconPaths[name]} />
    </svg>
  )
}

const primary =
  'inline-flex min-h-12 items-center justify-center gap-3 bg-clay px-6 text-sm font-semibold tracking-wide text-white transition-colors hover:bg-ink disabled:bg-[#e8dfd9] disabled:text-muted'
const iconButton =
  'inline-flex size-11 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-rosewood disabled:text-[#817069]'
const eyebrow = 'text-sm font-bold uppercase tracking-[.18em] text-clay'
const frame = 'mx-auto w-full max-w-[1400px] px-5 sm:px-9 lg:px-14'

function Picture({
  photo,
  sizes,
  className = '',
  eager = false,
}: {
  photo?: Photo
  sizes: string
  className?: string
  eager?: boolean
}) {
  const [broken, setBroken] = useState(false)
  if (!photo || !photo.url || broken) {
    return (
      <div className="absolute inset-0 grid place-content-center gap-3 bg-rosewood text-center text-sm text-muted">
        <span className="mx-auto">
          <Icon name="shirt" size={30} />
        </span>
        Foto indisponível
      </div>
    )
  }
  return (
    <Image
      src={photo.url}
      alt={photo.alt}
      fill
      sizes={sizes}
      priority={eager}
      onError={() => setBroken(true)}
      className={`object-cover ${className}`}
    />
  )
}

function Brand({
  storeName,
  logoUrl,
}: {
  storeName: string
  logoUrl: string
}) {
  const parts = storeName.trim().split(/\s+/)
  const first = parts[0] || 'MI'
  const rest = parts.slice(1).join(' ')
  return (
    <a
      href="#inicio"
      aria-label={`${storeName}, início`}
      className="inline-flex min-h-12 items-center gap-2.5"
    >
      <span className="relative size-11 overflow-hidden rounded-full border border-line bg-rosewood">
        <Picture photo={{ url: logoUrl, alt: '' }} sizes="44px" />
      </span>
      <span className="font-editorial text-[23px] leading-none">
        {first} {rest && <span className="italic">{rest}</span>}
      </span>
    </a>
  )
}

function Modal({
  title,
  onClose,
  children,
  footer,
  drawer = false,
}: {
  title: string
  onClose: () => void
  children: ReactNode
  footer?: ReactNode
  drawer?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const element = ref.current
    const trigger = document.activeElement
    const previousOverflow = document.body.style.overflow
    element?.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      element?.close()
      document.body.style.overflow = previousOverflow
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus()
    }
  }, [])
  return (
    <dialog
      ref={ref}
      aria-labelledby="modal-title"
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      className={`fixed overflow-hidden bg-ivory p-0 text-ink shadow-xl backdrop:bg-[#30201b]/45 open:flex open:flex-col ${
        drawer
          ? 'inset-y-0 right-0 left-auto m-0 h-dvh max-h-dvh w-full max-w-none sm:max-w-[490px]'
          : 'inset-0 m-0 h-dvh max-h-dvh w-full max-w-none sm:m-auto sm:h-auto sm:max-h-[90dvh] sm:w-[min(92vw,780px)]'
      }`}
    >
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-line bg-ivory px-3 py-2.5 sm:px-5">
        <div className="flex min-w-0 items-center gap-1.5">
          <button
            type="button"
            className={iconButton}
            aria-label="Voltar"
            onClick={onClose}
          >
            <Icon name="arrowLeft" />
          </button>
          <h2 id="modal-title" className="truncate font-editorial text-xl sm:text-2xl">
            {title}
          </h2>
        </div>
        <button
          type="button"
          className={iconButton}
          aria-label="Fechar"
          onClick={onClose}
        >
          <Icon name="close" />
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        {children}
      </div>
      {footer && (
        <div className="shrink-0 border-t border-line bg-ivory px-4 py-3 sm:px-6">
          {footer}
        </div>
      )}
    </dialog>
  )
}

export default function Storefront({
  products,
  settings,
}: {
  products: StorefrontProduct[]
  settings: StoreSettings
}) {
  const [filter, setFilter] = useState('Todas as peças')
  const [sort, setSort] = useState('featured')
  const [query, setQuery] = useState('')
  const [cart, setCart] = useState<Line[]>([])
  const [customer, setCustomer] = useState<CustomerDetails>(DEFAULT_CUSTOMER)
  const [ready, setReady] = useState(false)
  const [modal, setModal] = useState<'cart' | 'search' | 'product' | null>(null)
  const [selected, setSelected] = useState<StorefrontProduct | null>(null)
  const [selectedColor, setSelectedColor] = useState('')
  const [size, setSize] = useState('')
  const [photo, setPhoto] = useState(0)
  const [couponInput, setCouponInput] = useState('')
  const [coupon, setCoupon] = useState<{ code: string; percent: number } | null>(
    null,
  )
  const [status, setStatus] = useState('')
  const [checkoutError, setCheckoutError] = useState('')
  const [orderSent, setOrderSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [shippingOptions, setShippingOptions] = useState<ShippingOption[]>([])
  const [selectedShippingId, setSelectedShippingId] = useState('')
  const [shippingLoading, setShippingLoading] = useState(false)
  const [shippingMessage, setShippingMessage] = useState('')
  const bagButton = useRef<HTMLButtonElement>(null)

  const cleanWhatsapp = settings.whatsappNumber.replace(/\D/g, '')
  const whatsappUrl = `https://wa.me/${cleanWhatsapp}`
  const cleanInsta = settings.instagramHandle.replace(/^@/, '')
  const instagramUrl = `https://www.instagram.com/${cleanInsta}/`

  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(
        localStorage.getItem('mi-sacola-v1') ?? '[]',
      )
      if (Array.isArray(saved)) {
        setCart(
          saved
            .filter(
              (l): l is { id: string; color?: string; size: string; qty: number } =>
                Boolean(l) &&
                typeof l.id === 'string' &&
                typeof l.size === 'string' &&
                Number.isInteger(l.qty) &&
                l.qty > 0,
            )
            .map((l) => ({
              id: l.id,
              color: typeof l.color === 'string' ? l.color : '',
              size: l.size,
              qty: l.qty,
            })),
        )
      }
      const savedCustomer: unknown = JSON.parse(
        localStorage.getItem('mi-cliente-v1') ?? 'null',
      )
      if (savedCustomer && typeof savedCustomer === 'object') {
        setCustomer({
          ...DEFAULT_CUSTOMER,
          ...(savedCustomer as Partial<CustomerDetails>),
        })
      }
    } catch {
      /* Storage is optional. */
    }
    setReady(true)
  }, [])

  useEffect(() => {
    if (ready) {
      try {
        localStorage.setItem('mi-sacola-v1', JSON.stringify(cart))
        localStorage.setItem('mi-cliente-v1', JSON.stringify(customer))
      } catch {
        /* Storage is optional. */
      }
    }
  }, [ready, cart, customer])

  function findVariantStock(
    product: StorefrontProduct,
    itemColor: string,
    itemSize: string,
  ): number {
    const colorKey = normalizeColorKey(itemColor)
    const exact = product.sizes.find(
      (v) =>
        v.size === itemSize &&
        (!v.color || !colorKey || normalizeColorKey(v.color) === colorKey),
    )
    return exact?.stock ?? 0
  }

  function photosForColor(
    product: StorefrontProduct,
    itemColor: string,
  ): { list: Photo[]; isSpecific: boolean } {
    const colorKey = normalizeColorKey(itemColor)
    if (colorKey) {
      const matched = product.photos.filter(
        (ph) => ph.color && normalizeColorKey(ph.color) === colorKey,
      )
      if (matched.length > 0) return { list: matched, isSpecific: true }
    }
    const generic = product.photos.filter((ph) => !ph.color)
    if (generic.length > 0) return { list: generic, isSpecific: false }
    return { list: product.photos, isSpecific: false }
  }

  const lines = cart.flatMap((line) => {
    const product = products.find((p) => p.id === line.id)
    if (!product) return []
    const resolvedColor =
      line.color ||
      extractProductColors(product.color, product.sizes, product.photos)[0] ||
      product.color
    const max = findVariantStock(product, resolvedColor, line.size)
    return max > 0
      ? [
          {
            ...line,
            color: resolvedColor,
            qty: Math.min(line.qty, max),
            product,
            max,
          },
        ]
      : []
  })
  const count = lines.reduce((n, line) => n + line.qty, 0)
  const subtotal = lines.reduce(
    (n, line) => n + line.qty * effectivePrice(line.product),
    0,
  )
  const discount = coupon ? Math.round((subtotal * coupon.percent) / 100) : 0
  const selectedShipping =
    customer.deliveryMode === 'entrega'
      ? (shippingOptions.find((o) => o.id === selectedShippingId) ?? null)
      : null
  const shippingCents = selectedShipping ? selectedShipping.priceCents : 0
  const totalEstimated = Math.max(0, subtotal - discount + shippingCents)
  const categories = [
    'Todas as peças',
    ...new Set(products.map((p) => p.category)),
    'Promoções',
  ]
  const normalize = (value: string) =>
    value
      .toLocaleLowerCase('pt-BR')
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
  const shown = products.filter(
    (p) =>
      (filter === 'Todas as peças' ||
        (filter === 'Promoções' ? p.sale !== null : p.category === filter)) &&
      normalize(`${p.name} ${p.category} ${p.color} ${p.sku}`).includes(
        normalize(query.trim()),
      ),
  )
  if (sort === 'ascending')
    shown.sort((a, b) => effectivePrice(a) - effectivePrice(b))
  if (sort === 'descending')
    shown.sort((a, b) => effectivePrice(b) - effectivePrice(a))
  if (sort === 'featured')
    shown.sort((a, b) => Number(b.featured) - Number(a.featured))

  function changeQty(
    id: string,
    itemColor: string,
    itemSize: string,
    delta: number,
  ) {
    const product = products.find((p) => p.id === id)
    if (!product) return
    const max = findVariantStock(product, itemColor, itemSize)
    const colorKey = normalizeColorKey(itemColor)
    setCart((previous) => {
      const current = previous.find(
        (line) =>
          line.id === id &&
          normalizeColorKey(line.color) === colorKey &&
          line.size === itemSize,
      )
      const qty = Math.max(
        0,
        Math.min(max, Math.min(max, current?.qty ?? 0) + delta),
      )
      const rest = previous.filter(
        (line) =>
          line.id !== id ||
          normalizeColorKey(line.color) !== colorKey ||
          line.size !== itemSize,
      )
      return qty ? [...rest, { id, color: itemColor, size: itemSize, qty }] : rest
    })
  }

  async function applyCoupon() {
    setBusy(true)
    setStatus('')
    try {
      const result = await checkCoupon(couponInput)
      setCoupon(result)
      setStatus(
        result
          ? `Cupom aplicado: ${result.percent}% de desconto.`
          : 'Cupom inválido, inativo ou expirado.',
      )
    } catch {
      setStatus('Não foi possível verificar o cupom. Tente novamente.')
    } finally {
      setBusy(false)
    }
  }

  async function calculateShipping(zipRaw?: string) {
    const cleanZip = (zipRaw ?? customer.zip).replace(/\D/g, '')
    if (cleanZip.length !== 8) {
      setShippingMessage('Digite um CEP válido com 8 números.')
      return
    }
    setShippingLoading(true)
    setShippingMessage('')
    try {
      const res = await fetch('/api/shipping/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          zip: cleanZip,
          itemsCount: Math.max(1, count),
          subtotalCents: subtotal,
        }),
      })
      const data = (await res.json()) as {
        address?: string | null
        options?: ShippingOption[]
        providerConfigured?: boolean
        message?: string
        error?: string
      }
      if (!res.ok) {
        setShippingOptions([])
        setSelectedShippingId('')
        setShippingMessage(data.error || 'Não foi possível calcular o frete.')
        return
      }
      if (data.address) {
        setCustomer((c) => ({
          ...c,
          address: c.address.trim() ? c.address : data.address!,
        }))
      }
      const opts = data.options ?? []
      setShippingOptions(opts)
      setSelectedShippingId(opts[0]?.id ?? '')
      if (opts.length === 0) {
        setShippingMessage(
          data.message ||
            'Nenhuma transportadora disponível para este CEP. O frete será confirmado no WhatsApp.',
        )
      }
    } catch {
      setShippingMessage('Erro de conexão ao calcular o frete. Tente novamente.')
    } finally {
      setShippingLoading(false)
    }
  }

  async function checkout() {
    setCheckoutError('')
    if (customer.deliveryMode === 'entrega' && !customer.address.trim()) {
      setCheckoutError('Informe seu bairro ou endereço para entrega.')
      return
    }

    setBusy(true)
    let applied = coupon
    try {
      if (applied) {
        applied = await checkCoupon(applied.code)
        if (!applied || applied.percent !== coupon?.percent) {
          setCoupon(applied)
          setStatus('O desconto mudou. Confira o total antes de continuar.')
          return
        }
      }

      const rebate = applied ? Math.round((subtotal * applied.percent) / 100) : 0
      const cleanZip = customer.zip.replace(/\D/g, '')
      const zipLabel =
        cleanZip.length === 8 ? ` (CEP ${formatZipInput(cleanZip)})` : ''
      const deliveryLine =
        customer.deliveryMode === 'entrega'
          ? `Entrega — ${customer.address.trim()}${zipLabel}`
          : 'Retirada na loja'
      const freightCost = selectedShipping ? selectedShipping.priceCents : 0
      const freightSummary = selectedShipping
        ? `${selectedShipping.name} — ${freightCost === 0 ? 'Grátis' : money(freightCost)} (${selectedShipping.deliveryDays} ${selectedShipping.deliveryDays === 1 ? 'dia útil' : 'dias úteis'})`
        : null

      const messageParts = [
        `Olá, ${settings.storeName}! Gostaria de confirmar este pedido:`,
        '',
        '*Peças selecionadas:*',
        ...lines.map(
          (l) =>
            `• ${l.qty}× ${l.product.name} (${l.color}, tam. ${l.size}, ref. ${l.product.sku}) — ${money(l.qty * effectivePrice(l.product))}`,
        ),
        '',
        `Subtotal: ${money(subtotal)}`,
        ...(applied
          ? [`Cupom ${applied.code} (${applied.percent}%): −${money(rebate)}`]
          : []),
        ...(selectedShipping
          ? [
              `Frete (${selectedShipping.name}): ${freightCost === 0 ? 'Grátis' : money(freightCost)}`,
            ]
          : []),
        `*Total estimado: ${money(Math.max(0, subtotal - rebate + freightCost))}*`,
        '',
        '*Dados do atendimento:*',
        ...(customer.name.trim() ? [`• Cliente: ${customer.name.trim()}`] : []),
        `• Recebimento: ${deliveryLine}`,
        ...(freightSummary ? [`• Envio escolhido: ${freightSummary}`] : []),
        `• Pagamento preferido: ${customer.paymentMethod}`,
        ...(customer.notes.trim()
          ? [`• Observação: ${customer.notes.trim()}`]
          : []),
        '',
        'Podem confirmar disponibilidade, entrega e pagamento?',
      ]

      const url = `${whatsappUrl}?text=${encodeURIComponent(messageParts.join('\n'))}`
      const opened = window.open(url, '_blank', 'noopener,noreferrer')
      setCart([])
      setCoupon(null)
      setCouponInput('')
      setStatus('')
      setShippingOptions([])
      setSelectedShippingId('')
      setShippingMessage('')
      setOrderSent(true)
      try {
        localStorage.removeItem('mi-sacola-v1')
      } catch {
        /* Storage is optional. */
      }
      if (!opened) {
        window.location.assign(url)
      }
    } catch {
      setCheckoutError('Não foi possível finalizar. Tente novamente.')
    } finally {
      setBusy(false)
    }
  }

  const openProduct = (p: StorefrontProduct) => {
    const colors = extractProductColors(p.color, p.sizes, p.photos)
    const initialColor = colors[0] || p.color
    const sizesForInitial = p.sizes.filter(
      (v) =>
        !v.color ||
        normalizeColorKey(v.color) === normalizeColorKey(initialColor),
    )
    const availableSizes = sizesForInitial.filter((v) => v.stock > 0)
    setSelected(p)
    setSelectedColor(initialColor)
    setSize(availableSizes.length === 1 ? availableSizes[0].size : '')
    setPhoto(0)
    setModal('product')
  }
  const closeModal = () => setModal(null)

  const selectedColors = selected
    ? extractProductColors(selected.color, selected.sizes, selected.photos)
    : []
  const selectedPhotoSet = selected
    ? photosForColor(selected, selectedColor)
    : { list: [], isSpecific: false }
  const selectedSizesForColor = selected
    ? selected.sizes.filter(
        (v) =>
          !v.color ||
          !selectedColor ||
          normalizeColorKey(v.color) === normalizeColorKey(selectedColor),
      )
    : []

  return (
    <div id="inicio" className="min-h-screen bg-ivory text-ink">
      {settings.announcementBar && (
        <div className="bg-[#eaddd4] px-4 py-2.5 text-center text-sm font-medium text-ink">
          {settings.announcementBar}
        </div>
      )}

      <header className="sticky top-0 z-20 border-b border-line bg-ivory/95 backdrop-blur">
        <div
          className={`${frame} flex min-h-[74px] items-center justify-between gap-2`}
        >
          <Brand storeName={settings.storeName} logoUrl={settings.logoUrl} />
          <nav
            aria-label="Principal"
            className="hidden items-center gap-8 text-sm font-medium md:flex"
          >
            <a
              className="inline-flex min-h-11 items-center hover:text-clay"
              href="#inicio"
            >
              Início
            </a>
            <a
              className="inline-flex min-h-11 items-center hover:text-clay"
              href="#catalogo"
              onClick={() => {
                setFilter('Todas as peças')
                setQuery('')
              }}
            >
              Coleção
            </a>
            <a
              className="inline-flex min-h-11 items-center hover:text-clay"
              href="#catalogo"
              onClick={() => {
                setFilter('Promoções')
                setQuery('')
              }}
            >
              Promoções
            </a>
          </nav>
          <div className="flex items-center gap-1 sm:gap-3">
            <button
              className={iconButton}
              onClick={() => setModal('search')}
              aria-label="Buscar peças"
            >
              <Icon name="search" />
            </button>
            <button
              ref={bagButton}
              className="inline-flex min-h-11 items-center gap-2 rounded-full px-2 hover:bg-rosewood"
              onClick={() => setModal('cart')}
              aria-label={`Sacola, ${count} itens`}
            >
              <Icon name="bag" />
              <span className="grid size-6 place-items-center rounded-full bg-rosewood text-xs font-bold">
                {count}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main>
        <section className={`${frame} pt-5 sm:pt-7`} aria-labelledby="hero-title">
          <div className="grid overflow-hidden rounded-sm bg-[#ebe0d8] md:min-h-[472px] md:grid-cols-[1fr_1fr] xl:min-h-[500px]">
            <div className="relative flex flex-col items-start justify-center px-7 py-11 sm:px-12 lg:px-16 xl:px-20">
              <p className={`${eyebrow} flex items-center gap-3`}>
                <span className="w-7 border-t border-clay" />{' '}
                {settings.heroEyebrow}
              </p>
              <h1
                id="hero-title"
                className="mt-5 font-editorial text-[clamp(2.65rem,5.1vw,5rem)] leading-[1.06] tracking-[-.045em]"
              >
                {settings.heroTitle}{' '}
                <em className="font-medium text-clay">
                  {settings.heroHighlight}
                </em>
              </h1>
              <p className="mt-6 max-w-[35ch] text-base leading-relaxed text-muted">
                {settings.heroSubtitle}
              </p>
              <a href="#catalogo" className={`${primary} mt-8`}>
                Explorar coleção <Icon name="arrow" size={18} />
              </a>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-7 bottom-6 hidden text-[#b39482] lg:block"
              >
                <Icon name="spark" size={31} />
              </span>
            </div>
            <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#dfd4ca] md:aspect-auto md:min-h-full">
              <Picture
                photo={{
                  url: settings.heroImageUrl,
                  alt: `Campanha ${settings.storeName}`,
                }}
                sizes="(max-width: 767px) 100vw, 50vw"
                className="object-[center_18%]"
                eager
              />
            </div>
          </div>
        </section>

        <section
          id="catalogo"
          className={`${frame} scroll-mt-20 pt-13 pb-16 sm:pt-16`}
          aria-labelledby="catalog-title"
        >
          <div className="text-center">
            <p className={eyebrow}>O seu treino, do seu jeito</p>
            <h2
              id="catalog-title"
              className="mt-2 font-editorial text-4xl tracking-tight sm:text-[48px]"
            >
              Nossa coleção
            </h2>
            <p className="mt-3 text-base text-muted">
              Escolha suas peças favoritas e faça seu pedido pelo WhatsApp.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-x-5 gap-y-3 border-b border-line pb-4">
            <div className="flex flex-wrap gap-2" aria-label="Categorias">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => {
                    setFilter(category)
                    setQuery('')
                  }}
                  aria-pressed={filter === category}
                  className={`min-h-11 rounded-full border px-4 text-sm font-semibold transition-colors ${
                    filter === category
                      ? 'border-clay bg-clay text-white'
                      : 'border-line bg-white hover:bg-rosewood'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
            <label className="flex min-h-11 items-center gap-2 text-sm text-muted">
              Ordenar por
              <select
                className="min-h-11 rounded-sm border border-line bg-white px-2 font-semibold text-ink"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                <option value="featured">Destaques</option>
                <option value="ascending">Menor preço</option>
                <option value="descending">Maior preço</option>
              </select>
            </label>
          </div>

          {(filter !== 'Todas as peças' || query) && (
            <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
              <button
                type="button"
                onClick={() => {
                  setFilter('Todas as peças')
                  setQuery('')
                }}
                className="inline-flex min-h-10 items-center gap-1.5 border border-line bg-white px-3 text-xs font-semibold hover:bg-rosewood"
              >
                <Icon name="arrowLeft" size={15} /> Voltar para todas as peças
              </button>
              {query && <span>Busca: “{query}”</span>}
            </div>
          )}

          <p className="mt-4 mb-4 text-sm text-muted" aria-live="polite">
            {shown.length} {shown.length === 1 ? 'peça' : 'peças'}
          </p>

          {shown.length ? (
            <div className="grid grid-cols-2 items-start gap-x-3 gap-y-7 sm:gap-x-5 lg:grid-cols-4">
              {shown.map((p) => {
                const hasStock = p.sizes.some((v) => v.stock > 0)
                return (
                  <article key={p.id} className="flex min-w-0 flex-col">
                    <button
                      type="button"
                      onClick={() => openProduct(p)}
                      className="group relative block aspect-[3/4] w-full shrink-0 overflow-hidden rounded-sm bg-rosewood text-left"
                      aria-label={`Ver ${p.name}`}
                    >
                      <Picture
                        key={p.photos[0]?.url}
                        photo={p.photos[0]}
                        sizes="(max-width: 1023px) 50vw, 25vw"
                        className="object-[50%_18%] motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.04]"
                      />
                      {(p.sale !== null || p.featured || !hasStock) && (
                        <span className="absolute top-2 left-2 bg-ivory px-2.5 py-1.5 text-xs font-bold uppercase tracking-wider sm:top-3 sm:left-3">
                          {!hasStock
                            ? 'Esgotado'
                            : p.sale !== null
                              ? 'Oferta'
                              : 'Novidade'}
                        </span>
                      )}
                    </button>
                    <div className="mt-2 flex items-start justify-between gap-1">
                      <div className="min-w-0">
                        <h3 className="font-editorial text-lg leading-tight sm:text-xl">
                          <button
                            className="min-h-11 text-left hover:underline"
                            onClick={() => openProduct(p)}
                          >
                            {p.name}
                          </button>
                        </h3>
                        <p className="text-sm text-muted">{p.color}</p>
                        {(() => {
                          const cardColors = extractProductColors(
                            p.color,
                            p.sizes,
                            p.photos,
                          )
                          if (cardColors.length <= 1) return null
                          return (
                            <div
                              className="mt-1.5 flex items-center gap-1.5"
                              aria-label={`Cores: ${cardColors.join(', ')}`}
                            >
                              {cardColors.map((c) => (
                                <span
                                  key={c}
                                  title={c}
                                  className="size-3.5 rounded-full border border-black/15"
                                  style={{ backgroundColor: getColorHex(c) }}
                                />
                              ))}
                            </div>
                          )
                        })()}
                        <p className="mt-2 flex flex-wrap gap-x-2 text-sm font-bold">
                          {money(effectivePrice(p))}{' '}
                          {p.sale !== null && (
                            <del className="font-normal text-muted">
                              {money(p.price)}
                            </del>
                          )}
                        </p>
                      </div>
                      <button
                        className={`${iconButton} mt-1 border border-line bg-white`}
                        onClick={() => openProduct(p)}
                        aria-label={`Escolher tamanho de ${p.name}`}
                      >
                        <Icon name="plus" size={16} />
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          ) : (
            <div className="grid place-items-center gap-3 border border-line bg-white px-5 py-12 text-center">
              <Icon name="bag" size={28} />
              <p>
                {products.length
                  ? 'Nenhuma peça encontrada com esses filtros.'
                  : 'A coleção está sendo preparada. Fale com a loja para saber as novidades.'}
              </p>
              {products.length ? (
                <button
                  className={primary}
                  onClick={() => {
                    setQuery('')
                    setFilter('Todas as peças')
                  }}
                >
                  Ver todas as peças
                </button>
              ) : (
                <a href={whatsappUrl} className={primary}>
                  Falar no WhatsApp
                </a>
              )}
            </div>
          )}
        </section>

        <section
          aria-label="Como comprar"
          className="border-y border-line bg-[#f4ece6]"
        >
          <div
            className={`${frame} grid gap-5 py-7 sm:grid-cols-3 sm:gap-6 sm:py-9`}
          >
            {(
              [
                [
                  'shirt',
                  'Escolha seu look',
                  'Confira as cores e os tamanhos disponíveis.',
                ],
                [
                  'bag',
                  'Monte sua sacola',
                  'Adicione suas peças, aplique cupom e confira o total.',
                ],
                [
                  'chat',
                  'Peça pelo WhatsApp',
                  'Envie o pedido pronto e combine pagamento e entrega.',
                ],
              ] as const
            ).map(([icon, title, body]) => (
              <div key={title} className="flex items-start gap-3">
                <span className="rounded-full border border-line bg-ivory p-3 text-clay">
                  <Icon name={icon} />
                </span>
                <div>
                  <h3 className="font-semibold">{title}</h3>
                  <p className="mt-1 text-sm text-muted">{body}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer
        className={`${frame} flex flex-wrap items-center justify-between gap-4 py-7`}
      >
        <Brand storeName={settings.storeName} logoUrl={settings.logoUrl} />
        <div className="flex flex-wrap items-center gap-x-5 text-sm text-muted">
          <a
            href={instagramUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center gap-2 hover:text-ink"
          >
            <Icon name="insta" /> @{cleanInsta}
          </a>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center gap-2 hover:text-ink"
          >
            <Icon name="chat" /> WhatsApp
          </a>
          <Link
            href="/admin"
            className="inline-flex min-h-11 items-center underline-offset-4 hover:text-ink hover:underline"
          >
            Painel da loja
          </Link>
        </div>
      </footer>

      {modal === 'search' && (
        <Modal key="search" title="Buscar na coleção" onClose={closeModal}>
          <form
            className="flex flex-wrap gap-2 p-5"
            onSubmit={(e) => {
              e.preventDefault()
              const value = new FormData(e.currentTarget).get('query')
              setQuery(String(value ?? ''))
              setFilter('Todas as peças')
              closeModal()
              window.location.hash = 'catalogo'
            }}
          >
            <label htmlFor="search" className="w-full text-sm font-semibold">
              Peça, cor ou referência
            </label>
            <input
              autoFocus
              id="search"
              name="query"
              defaultValue={query}
              className="min-h-12 min-w-0 flex-1 border border-line bg-white px-3 text-sm"
              placeholder="Ex.: terracota, legging, MI-001"
            />
            <button className={primary}>Buscar</button>
          </form>
        </Modal>
      )}

      {modal === 'product' && selected && (
        <Modal
          key="product"
          title={selected.name}
          onClose={closeModal}
          footer={
            <div className="flex items-center gap-3">
              <div className="shrink-0">
                <p className="text-xs text-muted">Preço</p>
                <p className="text-base font-bold">
                  {money(effectivePrice(selected))}
                </p>
              </div>
              <button
                type="button"
                disabled={!size || !selectedColor}
                className={`${primary} flex-1`}
                onClick={() => {
                  setOrderSent(false)
                  changeQty(selected.id, selectedColor, size, 1)
                  setModal('cart')
                }}
              >
                <Icon name="bag" />{' '}
                {size ? 'Adicionar à sacola' : 'Escolha o tamanho'}
              </button>
            </div>
          }
        >
          <div className="grid gap-5 p-4 sm:grid-cols-2 sm:p-6">
            <div>
              <div className="relative mx-auto aspect-[3/4] max-h-[46dvh] w-full overflow-hidden rounded-sm bg-[#f3ece6] sm:max-h-none">
                <Picture
                  key={selectedPhotoSet.list[photo]?.url ?? 'fallback'}
                  photo={selectedPhotoSet.list[photo]}
                  sizes="(max-width: 639px) 90vw, 360px"
                  className="object-top"
                />
                {selectedColors.length > 1 &&
                  selectedColor &&
                  !selectedPhotoSet.isSpecific && (
                    <span className="absolute right-2 bottom-2 left-2 bg-ivory/95 px-2.5 py-1.5 text-center text-xs font-medium text-ink">
                      Foto ilustrativa do modelo · Cor selecionada:{' '}
                      <strong>{selectedColor}</strong>
                    </span>
                  )}
              </div>
              {selectedPhotoSet.list.length > 1 && (
                <div className="mt-2.5 flex flex-wrap justify-center gap-2 sm:justify-start">
                  {selectedPhotoSet.list.map((image, i) => (
                    <button
                      key={`${image.url}-${i}`}
                      type="button"
                      aria-pressed={photo === i}
                      aria-label={`Ver foto ${i + 1}`}
                      className={`relative size-14 overflow-hidden border-2 ${
                        photo === i ? 'border-clay' : 'border-transparent'
                      }`}
                      onClick={() => setPhoto(i)}
                    >
                      <Picture photo={image} sizes="56px" className="object-top" />
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="space-y-4">
              <p className="text-sm text-muted">
                {selected.category} · Ref. {selected.sku}
              </p>
              <p className="flex flex-wrap items-center gap-2 text-lg font-bold">
                {money(effectivePrice(selected))}{' '}
                {selected.sale !== null && (
                  <del className="text-sm font-normal text-muted">
                    {money(selected.price)}
                  </del>
                )}
              </p>
              {selected.description && (
                <p className="text-sm leading-relaxed text-muted">
                  {selected.description}
                </p>
              )}

              {selectedColors.length > 0 && (
                <fieldset>
                  <legend className="mb-2 text-sm font-bold">
                    Cor:{' '}
                    <span className="font-normal text-muted">
                      {selectedColor}
                    </span>
                  </legend>
                  <div className="flex flex-wrap gap-2">
                    {selectedColors.map((c) => {
                      const active =
                        normalizeColorKey(c) ===
                        normalizeColorKey(selectedColor)
                      return (
                        <button
                          key={c}
                          type="button"
                          aria-pressed={active}
                          onClick={() => {
                            setSelectedColor(c)
                            setPhoto(0)
                            const sizesForC = selected.sizes.filter(
                              (v) =>
                                (!v.color ||
                                  normalizeColorKey(v.color) ===
                                    normalizeColorKey(c)) &&
                                v.stock > 0,
                            )
                            setSize(
                              sizesForC.length === 1 ? sizesForC[0].size : '',
                            )
                          }}
                          className={`inline-flex min-h-10 items-center gap-2 border px-3 text-sm font-semibold transition-colors ${
                            active
                              ? 'border-clay bg-clay text-white'
                              : 'border-line bg-white hover:bg-rosewood'
                          }`}
                        >
                          <span
                            className="size-3.5 rounded-full border border-black/20"
                            style={{ backgroundColor: getColorHex(c) }}
                          />
                          {c}
                        </button>
                      )
                    })}
                  </div>
                </fieldset>
              )}

              <fieldset>
                <legend className="mb-2 text-sm font-bold">Tamanho</legend>
                <div className="flex flex-wrap gap-2">
                  {selectedSizesForColor.map((v) => {
                    const inBag =
                      lines.find(
                        (l) =>
                          l.id === selected.id &&
                          normalizeColorKey(l.color) ===
                            normalizeColorKey(selectedColor) &&
                          l.size === v.size,
                      )?.qty ?? 0
                    const unavailable = v.stock <= inBag
                    return (
                      <button
                        key={`${v.color ?? 'all'}-${v.size}`}
                        type="button"
                        disabled={unavailable}
                        aria-pressed={v.size === size}
                        className={`min-h-11 min-w-11 border px-3 text-sm font-semibold disabled:line-through ${
                          size === v.size
                            ? 'border-clay bg-clay text-white'
                            : 'border-line bg-white hover:bg-rosewood'
                        }`}
                        onClick={() => setSize(v.size)}
                      >
                        {v.size}
                      </button>
                    )
                  })}
                </div>
              </fieldset>
              <p className="text-xs text-muted">
                A loja confirma estoque, pagamento e entrega pelo WhatsApp.
              </p>
            </div>
          </div>
        </Modal>
      )}

      {modal === 'cart' && (
        <Modal
          key="cart"
          title={`Sua sacola (${count})`}
          drawer
          onClose={() => {
            closeModal()
            requestAnimationFrame(() => bagButton.current?.focus())
          }}
        >
          {lines.length ? (
            <div className="p-5 sm:p-6">
              <ul className="divide-y divide-line">
                {lines.map(
                  ({
                    product,
                    id,
                    color: itemColor,
                    size: itemSize,
                    qty,
                    max,
                  }) => {
                    const thumb = photosForColor(product, itemColor).list[0]
                    return (
                      <li
                        key={`${id}-${itemColor}-${itemSize}`}
                        className="flex gap-3 py-3"
                      >
                        <div className="relative aspect-[3/4] w-16 shrink-0 overflow-hidden bg-rosewood">
                          <Picture photo={thumb} sizes="64px" className="object-[50%_18%]" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold">{product.name}</p>
                          <p className="text-sm text-muted">
                            {itemColor} · Tam. {itemSize}
                          </p>
                          <div className="flex items-center">
                            <button
                              className={iconButton}
                              onClick={() =>
                                changeQty(id, itemColor, itemSize, -1)
                              }
                              aria-label={`Diminuir quantidade de ${product.name}, ${itemColor}, ${itemSize}`}
                            >
                              <Icon name="minus" size={16} />
                            </button>
                            <span className="min-w-6 text-center text-sm font-semibold">
                              {qty}
                            </span>
                            <button
                              className={iconButton}
                              disabled={qty >= max}
                              onClick={() =>
                                changeQty(id, itemColor, itemSize, 1)
                              }
                              aria-label={`Aumentar quantidade de ${product.name}, ${itemColor}, ${itemSize}`}
                            >
                              <Icon name="plus" size={16} />
                            </button>
                          </div>
                        </div>
                        <p className="shrink-0 text-sm font-bold">
                          {money(qty * effectivePrice(product))}
                        </p>
                      </li>
                    )
                  },
                )}
              </ul>

              <form
                className="mt-4 border-y border-line py-4"
                onSubmit={(e) => {
                  e.preventDefault()
                  void applyCoupon()
                }}
              >
                <label htmlFor="coupon" className="text-sm font-bold">
                  Cupom de desconto
                </label>
                <div className="mt-2 flex gap-2">
                  <input
                    id="coupon"
                    maxLength={32}
                    placeholder="Ex.: BEMVINDA10"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    className="min-h-11 min-w-0 flex-1 border border-line bg-white px-3 text-sm uppercase"
                  />
                  <button
                    className="min-h-11 border border-clay px-4 text-sm font-bold hover:bg-rosewood disabled:text-muted"
                    disabled={busy || !couponInput.trim()}
                  >
                    Aplicar
                  </button>
                </div>
                {coupon && (
                  <button
                    type="button"
                    disabled={busy}
                    className="mt-1 min-h-9 text-sm underline"
                    onClick={() => {
                      setCoupon(null)
                      setCouponInput('')
                      setStatus('Cupom removido.')
                    }}
                  >
                    Remover {coupon.code}
                  </button>
                )}
                {status && (
                  <p aria-live="polite" className="mt-2 text-sm text-muted">
                    {status}
                  </p>
                )}
              </form>

              <div className="space-y-3 border-b border-line py-4">
                <p className="text-sm font-bold">Seus dados para o pedido</p>
                <div>
                  <label
                    htmlFor="customer-name"
                    className="block text-xs font-semibold text-muted"
                  >
                    Seu nome
                  </label>
                  <input
                    id="customer-name"
                    type="text"
                    placeholder="Como podemos te chamar?"
                    value={customer.name}
                    onChange={(e) =>
                      setCustomer((c) => ({ ...c, name: e.target.value }))
                    }
                    className="mt-1 min-h-10 w-full border border-line bg-white px-3 text-sm"
                  />
                </div>

                <div>
                  <span className="block text-xs font-semibold text-muted">
                    Recebimento
                  </span>
                  <div className="mt-1 grid grid-cols-2 gap-2">
                    {(
                      [
                        ['entrega', 'Entrega'],
                        ['retirada', 'Retirada'],
                      ] as const
                    ).map(([value, label]) => (
                      <button
                        key={value}
                        type="button"
                        aria-pressed={customer.deliveryMode === value}
                        onClick={() => {
                          setCheckoutError('')
                          setCustomer((c) => ({ ...c, deliveryMode: value }))
                        }}
                        className={`min-h-10 border px-3 text-sm font-semibold transition-colors ${
                          customer.deliveryMode === value
                            ? 'border-clay bg-clay text-white'
                            : 'border-line bg-white hover:bg-rosewood'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {customer.deliveryMode === 'entrega' && (
                  <div className="space-y-3">
                    <div>
                      <label
                        htmlFor="customer-zip"
                        className="block text-xs font-semibold text-muted"
                      >
                        CEP para calcular o frete
                      </label>
                      <div className="mt-1 flex gap-2">
                        <input
                          id="customer-zip"
                          type="text"
                          inputMode="numeric"
                          maxLength={9}
                          placeholder="00000-000"
                          value={customer.zip}
                          onChange={(e) => {
                            const formatted = formatZipInput(e.target.value)
                            setCustomer((c) => ({ ...c, zip: formatted }))
                            if (formatted.replace(/\D/g, '').length === 8) {
                              void calculateShipping(formatted)
                            }
                          }}
                          className="min-h-10 min-w-0 flex-1 border border-line bg-white px-3 text-sm"
                        />
                        <button
                          type="button"
                          disabled={
                            shippingLoading ||
                            customer.zip.replace(/\D/g, '').length !== 8
                          }
                          onClick={() => void calculateShipping()}
                          className="min-h-10 border border-clay px-3 text-xs font-bold hover:bg-rosewood disabled:text-muted"
                        >
                          {shippingLoading ? 'Calculando...' : 'Calcular'}
                        </button>
                      </div>
                      {shippingMessage && (
                        <p className="mt-1.5 text-xs text-muted">
                          {shippingMessage}
                        </p>
                      )}
                    </div>

                    {shippingOptions.length > 0 && (
                      <fieldset className="space-y-1.5">
                        <legend className="text-xs font-semibold text-muted">
                          Opções de envio
                        </legend>
                        {shippingOptions.map((opt) => {
                          const active = opt.id === selectedShippingId
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              aria-pressed={active}
                              onClick={() => setSelectedShippingId(opt.id)}
                              className={`flex w-full items-center justify-between gap-2 border px-3 py-2 text-left text-xs transition-colors ${
                                active
                                  ? 'border-clay bg-[#f4ece6] font-semibold'
                                  : 'border-line bg-white hover:bg-ivory'
                              }`}
                            >
                              <span>
                                <span className="block text-sm text-ink">
                                  {opt.name}
                                </span>
                                <span className="text-muted">
                                  Em até {opt.deliveryDays}{' '}
                                  {opt.deliveryDays === 1
                                    ? 'dia útil'
                                    : 'dias úteis'}
                                </span>
                              </span>
                              <span className="shrink-0 text-sm font-bold text-ink">
                                {opt.priceCents === 0 ? (
                                  <span className="text-clay">Grátis</span>
                                ) : (
                                  money(opt.priceCents)
                                )}
                              </span>
                            </button>
                          )
                        })}
                      </fieldset>
                    )}

                    <div>
                      <label
                        htmlFor="customer-address"
                        className="block text-xs font-semibold text-muted"
                      >
                        Endereço / Bairro / Número
                      </label>
                      <input
                        id="customer-address"
                        type="text"
                        placeholder="Ex.: Rua 10, nº 120, Setor Bueno, Goiânia"
                        value={customer.address}
                        onChange={(e) => {
                          setCheckoutError('')
                          setCustomer((c) => ({ ...c, address: e.target.value }))
                        }}
                        className="mt-1 min-h-10 w-full border border-line bg-white px-3 text-sm"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <span className="block text-xs font-semibold text-muted">
                    Forma de pagamento preferida
                  </span>
                  <div className="mt-1 grid grid-cols-3 gap-2">
                    {(['Pix', 'Cartão', 'Dinheiro'] as const).map((method) => (
                      <button
                        key={method}
                        type="button"
                        aria-pressed={customer.paymentMethod === method}
                        onClick={() =>
                          setCustomer((c) => ({ ...c, paymentMethod: method }))
                        }
                        className={`min-h-10 border px-2 text-sm font-semibold transition-colors ${
                          customer.paymentMethod === method
                            ? 'border-clay bg-clay text-white'
                            : 'border-line bg-white hover:bg-rosewood'
                        }`}
                      >
                        {method}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="customer-notes"
                    className="block text-xs font-semibold text-muted"
                  >
                    Observação (opcional)
                  </label>
                  <input
                    id="customer-notes"
                    type="text"
                    placeholder="Ex.: Melhor horário para entrega"
                    value={customer.notes}
                    onChange={(e) =>
                      setCustomer((c) => ({ ...c, notes: e.target.value }))
                    }
                    className="mt-1 min-h-10 w-full border border-line bg-white px-3 text-sm"
                  />
                </div>
              </div>

              <dl className="space-y-2 py-4 text-sm">
                <div className="flex justify-between">
                  <dt>Subtotal</dt>
                  <dd>{money(subtotal)}</dd>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-clay">
                    <dt>Desconto ({coupon?.code})</dt>
                    <dd>−{money(discount)}</dd>
                  </div>
                )}
                {selectedShipping && (
                  <div className="flex justify-between">
                    <dt>Frete ({selectedShipping.name})</dt>
                    <dd>
                      {shippingCents === 0 ? 'Grátis' : money(shippingCents)}
                    </dd>
                  </div>
                )}
                <div className="flex justify-between text-lg font-bold">
                  <dt>Total estimado</dt>
                  <dd>{money(totalEstimated)}</dd>
                </div>
              </dl>

              {checkoutError && (
                <p
                  role="alert"
                  className="mb-3 border border-[#c98b7b] bg-[#f9ece8] px-3 py-2 text-sm text-[#7a2e1f]"
                >
                  {checkoutError}
                </p>
              )}

              <button
                className={`${primary} w-full`}
                disabled={busy}
                onClick={() => void checkout()}
              >
                <Icon name="chat" /> Finalizar no WhatsApp
              </button>
              <p className="mt-3 text-center text-xs text-muted">
                {settings.checkoutNote}
              </p>
            </div>
          ) : (
            <div className="grid justify-items-center gap-4 px-6 py-14 text-center">
              <Icon name={orderSent ? 'chat' : 'bag'} size={34} />
              <p className="font-semibold">
                {orderSent
                  ? 'Pedido enviado para o WhatsApp!'
                  : 'Sua sacola está vazia.'}
              </p>
              {orderSent && (
                <p className="max-w-xs text-sm text-muted">
                  Sua sacola foi limpa. Agora é só concluir o atendimento com a
                  loja no WhatsApp.
                </p>
              )}
              <button
                className={primary}
                onClick={() => {
                  setOrderSent(false)
                  closeModal()
                }}
              >
                Continuar comprando
              </button>
            </div>
          )}
        </Modal>
      )}
    </div>
  )
}
