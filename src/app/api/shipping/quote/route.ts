import { getStoreSettings } from '@/lib/db'
import type { ShippingOption } from '@/lib/types'

type QuoteBody = {
  zip?: string
  itemsCount?: number
  subtotalCents?: number
}

type ViaCepResponse = {
  erro?: boolean
  logradouro?: string
  bairro?: string
  localidade?: string
  uf?: string
}

type ViaCepResult = {
  address: string | null
  city: string | null
  uf: string | null
}

function normalizeText(value: string): string {
  return value
    .trim()
    .toLocaleLowerCase('pt-BR')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
}

function isItapurangaGo(zip: string, cepInfo: ViaCepResult): boolean {
  if (zip.startsWith('76680')) return true
  if (
    cepInfo.city &&
    cepInfo.uf &&
    normalizeText(cepInfo.city) === 'itapuranga' &&
    normalizeText(cepInfo.uf) === 'go'
  ) {
    return true
  }
  return false
}

async function lookupViaCep(zip: string): Promise<ViaCepResult> {
  try {
    const res = await fetch(`https://viacep.com.br/ws/${zip}/json/`, {
      signal: AbortSignal.timeout(5000),
    })
    if (!res.ok) return { address: null, city: null, uf: null }
    const data = (await res.json()) as ViaCepResponse
    if (data.erro) return { address: null, city: null, uf: null }
    const parts = [
      data.logradouro,
      data.bairro,
      data.localidade && data.uf ? `${data.localidade}/${data.uf}` : data.localidade,
    ].filter(Boolean)
    return {
      address: parts.length ? parts.join(', ') : null,
      city: data.localidade ?? null,
      uf: data.uf ?? null,
    }
  } catch {
    return { address: null, city: null, uf: null }
  }
}

async function quoteMelhorEnvio(params: {
  token: string
  originZip: string
  destZip: string
  unitWeightKg: number
  itemsCount: number
  declaredValue: number
}): Promise<ShippingOption[]> {
  const baseUrl =
    process.env.MELHOR_ENVIO_SANDBOX === 'true'
      ? 'https://sandbox.melhorenvio.com.br'
      : 'https://melhorenvio.com.br'

  const unitInsurance = Math.max(
    1,
    Number((params.declaredValue / Math.max(1, params.itemsCount)).toFixed(2)),
  )

  const res = await fetch(`${baseUrl}/api/v2/me/shipment/calculate`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      Authorization: `Bearer ${params.token}`,
      'User-Agent': 'MI Fitness (contato@mifitnesswear.com.br)',
    },
    body: JSON.stringify({
      from: { postal_code: params.originZip },
      to: { postal_code: params.destZip },
      products: [
        {
          id: 'mi-fitness-item',
          width: 22,
          height: 4,
          length: 28,
          weight: Math.max(0.1, Number(params.unitWeightKg.toFixed(2))),
          insurance_value: unitInsurance,
          quantity: params.itemsCount,
        },
      ],
      options: {
        receipt: false,
        own_hand: false,
      },
    }),
    signal: AbortSignal.timeout(10000),
  })

  if (!res.ok) {
    const errText = await res.text().catch(() => '')
    throw new Error(
      `Melhor Envio retornou status ${res.status}${errText ? `: ${errText.slice(0, 180)}` : ''}`,
    )
  }

  const raw = (await res.json()) as Array<{
    id?: number | string
    name?: string
    price?: string | number
    custom_price?: string | number
    delivery_time?: number
    custom_delivery_time?: number
    error?: string
    company?: { name?: string }
  }>

  if (!Array.isArray(raw)) return []

  const options: ShippingOption[] = []
  for (const item of raw) {
    if (item.error) continue
    const priceNum = Number(item.custom_price ?? item.price)
    if (!Number.isFinite(priceNum) || priceNum <= 0) continue
    const company = item.company?.name?.trim() || 'Transportadora'
    const serviceName = item.name?.trim() || 'Envio'
    const displayName = serviceName.toLowerCase().includes(company.toLowerCase())
      ? serviceName
      : `${company} ${serviceName}`
    const priceCents = Math.round(priceNum * 100)
    options.push({
      id: `me-${item.id ?? displayName}`,
      name: displayName,
      company,
      priceCents,
      originalPriceCents: priceCents,
      deliveryDays: Number(item.custom_delivery_time ?? item.delivery_time ?? 5),
    })
  }

  return options.sort((a, b) => a.priceCents - b.priceCents).slice(0, 6)
}

async function quoteFrenet(params: {
  token: string
  originZip: string
  destZip: string
  weightKg: number
  declaredValue: number
}): Promise<ShippingOption[]> {
  const res = await fetch('https://api.frenet.com.br/shipping/quote', {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      token: params.token,
    },
    body: JSON.stringify({
      SellerCEP: params.originZip,
      RecipientCEP: params.destZip,
      ShipmentInvoiceValue: Math.max(1, Number(params.declaredValue.toFixed(2))),
      ShippingServiceCode: null,
      ShippingItemArray: [
        {
          Height: 6,
          Length: 30,
          Quantity: 1,
          Weight: Math.max(0.1, Number(params.weightKg.toFixed(2))),
          Width: 24,
        },
      ],
      RecipientCountry: 'BR',
    }),
    signal: AbortSignal.timeout(10000),
  })

  if (!res.ok) {
    throw new Error(`Frenet retornou status ${res.status}`)
  }

  const data = (await res.json()) as {
    ShippingSevicesArray?: Array<{
      Carrier?: string
      ServiceCode?: string
      ServiceDescription?: string
      ShippingPrice?: string | number
      DeliveryTime?: string | number
      Error?: boolean
    }>
  }

  const list = data.ShippingSevicesArray ?? []
  const options: ShippingOption[] = []
  for (const item of list) {
    if (item.Error) continue
    const priceNum = Number(String(item.ShippingPrice ?? '').replace(',', '.'))
    if (!Number.isFinite(priceNum) || priceNum <= 0) continue
    const company = item.Carrier?.trim() || 'Transportadora'
    const desc = item.ServiceDescription?.trim() || 'Envio'
    const displayName = desc.toLowerCase().includes(company.toLowerCase())
      ? desc
      : `${company} ${desc}`
    const priceCents = Math.round(priceNum * 100)
    options.push({
      id: `fr-${item.ServiceCode ?? displayName}`,
      name: displayName,
      company,
      priceCents,
      originalPriceCents: priceCents,
      deliveryDays: Math.max(1, Number(item.DeliveryTime) || 5),
    })
  }

  return options.sort((a, b) => a.priceCents - b.priceCents).slice(0, 6)
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as QuoteBody
    const destZip = String(body.zip ?? '').replace(/\D/g, '')
    if (destZip.length !== 8) {
      return Response.json(
        { error: 'Informe um CEP válido com 8 dígitos.' },
        { status: 400 },
      )
    }

    const itemsCount = Math.max(
      1,
      Math.min(50, Math.floor(Number(body.itemsCount) || 1)),
    )
    const subtotalCents = Math.max(0, Math.round(Number(body.subtotalCents) || 0))

    const [settings, cepInfo] = await Promise.all([
      getStoreSettings(),
      lookupViaCep(destZip),
    ])

    const localCityFree = isItapurangaGo(destZip, cepInfo)
    const localOption: ShippingOption[] = localCityFree
      ? [
          {
            id: 'local-itapuranga-go',
            name: 'Entrega local — Itapuranga/GO',
            company: 'MI Fitness',
            priceCents: 0,
            originalPriceCents: 0,
            deliveryDays: 1,
          },
        ]
      : []

    const rawOriginZip = (settings.originZip || '76680970').replace(/\D/g, '')
    const originZip =
      rawOriginZip === '74000000' || rawOriginZip === '76680000'
        ? '76680970'
        : rawOriginZip
    const unitWeightKg = (settings.itemWeightGrams || 300) / 1000
    const weightKg = itemsCount * unitWeightKg
    const declaredValue = subtotalCents / 100

    const melhorEnvioToken = process.env.MELHOR_ENVIO_TOKEN?.trim()
    const frenetToken = process.env.FRENET_TOKEN?.trim()

    if (!melhorEnvioToken && !frenetToken) {
      return Response.json({
        address: cepInfo.address,
        options: localOption,
        providerConfigured: localCityFree,
        freeShippingUnlocked: localCityFree,
        message: localCityFree
          ? 'Entrega gratuita disponível para Itapuranga/GO!'
          : 'Cálculo automático para outras cidades aguardando token (Melhor Envio ou Frenet). O frete será confirmado no WhatsApp.',
      })
    }

    let carrierOptions: ShippingOption[] = []
    try {
      const rawOptions = melhorEnvioToken
        ? await quoteMelhorEnvio({
            token: melhorEnvioToken,
            originZip,
            destZip,
            unitWeightKg,
            itemsCount,
            declaredValue,
          })
        : await quoteFrenet({
            token: frenetToken!,
            originZip,
            destZip,
            weightKg,
            declaredValue,
          })

      const freeShippingUnlocked =
        settings.freeShippingMinCents > 0 &&
        subtotalCents >= settings.freeShippingMinCents

      carrierOptions = rawOptions.map((opt, idx) =>
        freeShippingUnlocked && idx === 0 && !localCityFree
          ? { ...opt, priceCents: 0 }
          : opt,
      )
    } catch (carrierError) {
      if (!localCityFree) throw carrierError
    }

    return Response.json({
      address: cepInfo.address,
      options: [...localOption, ...carrierOptions],
      providerConfigured: true,
      freeShippingUnlocked:
        localCityFree ||
        (settings.freeShippingMinCents > 0 &&
          subtotalCents >= settings.freeShippingMinCents),
    })
  } catch (error) {
    return Response.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Não foi possível calcular o frete agora.',
      },
      { status: 500 },
    )
  }
}
