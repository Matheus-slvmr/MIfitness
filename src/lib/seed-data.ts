import type { Coupon, Product, StoreSettings } from './types'

export const DEFAULT_SETTINGS: StoreSettings = {
  storeName: 'MI Fitness',
  whatsappNumber: '5562986365313',
  instagramHandle: 'mi.fitnesswear',
  announcementBar: 'Moda fitness feminina · Pedidos pelo WhatsApp',
  heroEyebrow: 'Coleção Essencial',
  heroTitle: 'Movimento com',
  heroHighlight: 'estilo.',
  heroSubtitle:
    'Peças que acompanham seu ritmo, do treino à rotina. Vista-se para se sentir bem em cada movimento.',
  heroBadge: '',
  heroImageUrl: '/editorial/campanha.jpeg',
  logoUrl: '/editorial/logo.jpeg',
  checkoutNote:
    'O pedido só é confirmado no atendimento. Frete e pagamento são combinados diretamente com a loja.',
  originZip: '74000000',
  itemWeightGrams: 300,
  freeShippingMinCents: 0,
}

export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'prod-conjunto-short-nadador',
    name: 'Conjunto Short + Top Nadador',
    sku: 'MI-001',
    active: true,
    featured: true,
    category: 'Conjuntos',
    color: 'Terra, Preto, Roxo',
    description:
      'Conjunto em poliamida de alta compressão com cós alto anatômico e top nadador de sustentação confortável.',
    priceCents: 18990,
    salePriceCents: null,
    variants: [
      { color: 'Terra', size: 'P', stock: 1 },
      { color: 'Preto', size: 'M', stock: 1 },
      { color: 'Roxo', size: 'M', stock: 1 },
    ],
    photos: [
      {
        url: '/editorial/campanha.jpeg',
        alt: 'Conjunto Short + Top Nadador cor Terra',
        color: 'Terra',
      },
    ],
    sortOrder: 1,
  },
  {
    id: 'prod-conjunto-short-frente-unica',
    name: 'Conjunto Short + Top Frente Única',
    sku: 'MI-002',
    active: true,
    featured: true,
    category: 'Conjuntos',
    color: 'Marrom, Azul Marinho, Roxo',
    description:
      'Conjunto short cintura alta com top frente única e detalhe torcido nas costas. Modelagem firme e confortável.',
    priceCents: 18990,
    salePriceCents: null,
    variants: [
      { color: 'Marrom', size: 'M', stock: 1 },
      { color: 'Azul Marinho', size: 'M', stock: 1 },
      { color: 'Roxo', size: 'M', stock: 1 },
    ],
    photos: [
      {
        url: '/catalog/conjunto-short-frente-unica-marrom-frente.jpg',
        alt: 'Conjunto Short + Top Frente Única Marrom — frente',
        color: 'Marrom',
      },
      {
        url: '/catalog/conjunto-short-frente-unica-marrom-costas.jpg',
        alt: 'Conjunto Short + Top Frente Única Marrom — costas',
        color: 'Marrom',
      },
    ],
    sortOrder: 2,
  },
  {
    id: 'prod-conjunto-legging-frente-unica',
    name: 'Conjunto Legging + Top Frente Única',
    sku: 'MI-003',
    active: true,
    featured: true,
    category: 'Conjuntos',
    color: 'Roxo, Azul Bebê',
    description:
      'Conjunto legging cintura alta com top frente única e detalhe nó nas costas. Tecido encorpado com zero transparência.',
    priceCents: 21990,
    salePriceCents: null,
    variants: [
      { color: 'Roxo', size: 'P', stock: 1 },
      { color: 'Azul Bebê', size: 'M', stock: 1 },
    ],
    photos: [
      {
        url: '/catalog/conjunto-legging-frente-unica-roxo-frente.jpg',
        alt: 'Conjunto Legging + Top Frente Única Roxo — frente',
        color: 'Roxo',
      },
      {
        url: '/catalog/conjunto-legging-frente-unica-roxo-costas.jpg',
        alt: 'Conjunto Legging + Top Frente Única Roxo — costas',
        color: 'Roxo',
      },
    ],
    sortOrder: 3,
  },
  {
    id: 'prod-macacao-alcinha',
    name: 'Macacão Alcinha Costas Abertas',
    sku: 'MI-004',
    active: true,
    featured: true,
    category: 'Macacões',
    color: 'Preto, Terra',
    description:
      'Macacão fitness com alças finas cruzadas e recorte aberto nas costas. Modela o corpo com sustentação e conforto.',
    priceCents: 22990,
    salePriceCents: null,
    variants: [
      { color: 'Preto', size: 'M', stock: 1 },
      { color: 'Terra', size: 'M', stock: 1 },
    ],
    photos: [
      {
        url: '/catalog/macacao-alcinha-preto-frente.jpg',
        alt: 'Macacão Alcinha Costas Abertas Preto — frente',
        color: 'Preto',
      },
      {
        url: '/catalog/macacao-alcinha-preto-costas.jpg',
        alt: 'Macacão Alcinha Costas Abertas Preto — costas',
        color: 'Preto',
      },
    ],
    sortOrder: 4,
  },
  {
    id: 'prod-conjunto-legging-decote',
    name: 'Conjunto Legging + Top Decote Costas',
    sku: 'MI-005',
    active: true,
    featured: true,
    category: 'Conjuntos',
    color: 'Azul Marinho',
    description:
      'Conjunto legging de cós alto com top de alças largas e decote em V nas costas.',
    priceCents: 21990,
    salePriceCents: null,
    variants: [{ color: 'Azul Marinho', size: 'P', stock: 1 }],
    photos: [
      {
        url: '/catalog/conjunto-legging-decote-azul-marinho-frente.jpg',
        alt: 'Conjunto Legging + Top Decote Costas Azul Marinho',
        color: 'Azul Marinho',
      },
    ],
    sortOrder: 5,
  },
  {
    id: 'prod-macacao-manga-curta',
    name: 'Macacão Manga Curta Costas Abertas',
    sku: 'MI-006',
    active: true,
    featured: false,
    category: 'Macacões',
    color: 'Preto, Marrom',
    description:
      'Macacão manga curta com decote aberto nas costas. Conforto, estilo e caimento impecável para o treino.',
    priceCents: 22990,
    salePriceCents: null,
    variants: [
      { color: 'Preto', size: 'G', stock: 1 },
      { color: 'Marrom', size: 'M', stock: 1 },
    ],
    photos: [
      {
        url: '/catalog/macacao-manga-curta-preto-frente.jpg',
        alt: 'Macacão Manga Curta Costas Abertas Preto — frente',
        color: 'Preto',
      },
      {
        url: '/catalog/macacao-manga-curta-preto-costas.jpg',
        alt: 'Macacão Manga Curta Costas Abertas Preto — costas',
        color: 'Preto',
      },
    ],
    sortOrder: 6,
  },
  {
    id: 'prod-conjunto-cropped-tiras',
    name: 'Conjunto Legging + Cropped Tiras Costas',
    sku: 'MI-007',
    active: true,
    featured: false,
    category: 'Conjuntos',
    color: 'Azul Marinho, Bordô',
    description:
      'Conjunto legging cintura alta com cropped manga curta e tiras cruzadas nas costas.',
    priceCents: 21990,
    salePriceCents: null,
    variants: [
      { color: 'Azul Marinho', size: 'G', stock: 1 },
      { color: 'Bordô', size: 'M', stock: 1 },
    ],
    photos: [
      {
        url: '/catalog/conjunto-cropped-tiras-azul-frente.jpg',
        alt: 'Conjunto Legging + Cropped Tiras Costas Azul Marinho — frente',
        color: 'Azul Marinho',
      },
      {
        url: '/catalog/conjunto-cropped-tiras-azul-costas.jpg',
        alt: 'Conjunto Legging + Cropped Tiras Costas Azul Marinho — costas',
        color: 'Azul Marinho',
      },
    ],
    sortOrder: 7,
  },
  {
    id: 'prod-conjunto-flare-verde',
    name: 'Conjunto Calça Flare + Blusa Manga Curta',
    sku: 'MI-008',
    active: true,
    featured: false,
    category: 'Conjuntos',
    color: 'Verde Musgo',
    description:
      'Conjunto versátil com blusa manga curta e calça flare de caimento elegante, ideal do treino ao casual.',
    priceCents: 22990,
    salePriceCents: null,
    variants: [{ color: 'Verde Musgo', size: 'M', stock: 1 }],
    photos: [
      {
        url: '/catalog/conjunto-flare-verde.jpg',
        alt: 'Conjunto Calça Flare + Blusa Verde Musgo',
        color: 'Verde Musgo',
      },
    ],
    sortOrder: 8,
  },
]

export const DEFAULT_COUPONS: Coupon[] = [
  {
    id: 'coupon-bemvinda10',
    code: 'BEMVINDA10',
    percent: 10,
    active: true,
    expiresAt: null,
  },
]
