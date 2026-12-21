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
}

export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'prod-conjunto-short-nadador',
    name: 'Conjunto Short + Top Nadador',
    sku: 'MI-001',
    active: true,
    featured: true,
    category: 'Conjuntos',
    color: 'Terra (P) · Preto e Roxo (M)',
    description:
      'Conjunto em poliamida de alta compressão com cós alto anatômico e top nadador de sustentação confortável. Disponível no tamanho P na cor Terra e no tamanho M nas cores Preto e Roxo.',
    priceCents: 18990,
    salePriceCents: null,
    variants: [
      { size: 'P', stock: 1 },
      { size: 'M', stock: 2 },
      { size: 'G', stock: 0 },
    ],
    photos: [
      {
        url: '/editorial/campanha.jpeg',
        alt: 'Conjunto Short + Top Nadador',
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
    color: 'Marrom, Azul Marinho e Roxo (M)',
    description:
      'Conjunto short cintura alta com top frente única e detalhe torcido nas costas. Disponível no tamanho M nas cores Marrom, Azul Marinho e Roxo.',
    priceCents: 18990,
    salePriceCents: null,
    variants: [
      { size: 'P', stock: 0 },
      { size: 'M', stock: 3 },
      { size: 'G', stock: 0 },
    ],
    photos: [
      {
        url: '/catalog/conjunto-short-frente-unica-marrom-frente.jpg',
        alt: 'Conjunto Short + Top Frente Única — frente',
      },
      {
        url: '/catalog/conjunto-short-frente-unica-marrom-costas.jpg',
        alt: 'Conjunto Short + Top Frente Única — costas',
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
    color: 'Roxo (P) · Azul Bebê (M)',
    description:
      'Conjunto legging cintura alta com top frente única e detalhe nó nas costas. Tecido encorpado com zero transparência. Disponível no tamanho P na cor Roxo e no tamanho M na cor Azul Bebê.',
    priceCents: 21990,
    salePriceCents: null,
    variants: [
      { size: 'P', stock: 1 },
      { size: 'M', stock: 1 },
      { size: 'G', stock: 0 },
    ],
    photos: [
      {
        url: '/catalog/conjunto-legging-frente-unica-roxo-frente.jpg',
        alt: 'Conjunto Legging + Top Frente Única — frente',
      },
      {
        url: '/catalog/conjunto-legging-frente-unica-roxo-costas.jpg',
        alt: 'Conjunto Legging + Top Frente Única — costas',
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
    color: 'Preto e Terra (M)',
    description:
      'Macacão fitness com alças finas cruzadas e recorte aberto nas costas. Modela o corpo com sustentação e conforto. Disponível no tamanho M nas cores Preto e Terra.',
    priceCents: 22990,
    salePriceCents: null,
    variants: [
      { size: 'P', stock: 0 },
      { size: 'M', stock: 2 },
      { size: 'G', stock: 0 },
    ],
    photos: [
      {
        url: '/catalog/macacao-alcinha-preto-frente.jpg',
        alt: 'Macacão Alcinha Costas Abertas — frente',
      },
      {
        url: '/catalog/macacao-alcinha-preto-costas.jpg',
        alt: 'Macacão Alcinha Costas Abertas — costas',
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
    color: 'Azul Marinho (P)',
    description:
      'Conjunto legging de cós alto com top de alças largas e decote em V nas costas. Disponível no tamanho P na cor Azul Marinho.',
    priceCents: 21990,
    salePriceCents: null,
    variants: [
      { size: 'P', stock: 1 },
      { size: 'M', stock: 0 },
      { size: 'G', stock: 0 },
    ],
    photos: [
      {
        url: '/catalog/conjunto-legging-decote-azul-marinho-frente.jpg',
        alt: 'Conjunto Legging + Top Decote Costas Azul Marinho',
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
    color: 'Preto (G) · Marrom (M)',
    description:
      'Macacão manga curta com decote aberto nas costas. Conforto, estilo e caimento impecável para o treino. Disponível no tamanho G na cor Preto e no tamanho M na cor Marrom.',
    priceCents: 22990,
    salePriceCents: null,
    variants: [
      { size: 'P', stock: 0 },
      { size: 'M', stock: 1 },
      { size: 'G', stock: 1 },
    ],
    photos: [
      {
        url: '/catalog/macacao-manga-curta-preto-frente.jpg',
        alt: 'Macacão Manga Curta Costas Abertas — frente',
      },
      {
        url: '/catalog/macacao-manga-curta-preto-costas.jpg',
        alt: 'Macacão Manga Curta Costas Abertas — costas',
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
    color: 'Azul Marinho (G) · Bordô (M)',
    description:
      'Conjunto legging cintura alta com cropped manga curta e tiras cruzadas nas costas. Disponível no tamanho G na cor Azul Marinho e no tamanho M na cor Bordô.',
    priceCents: 21990,
    salePriceCents: null,
    variants: [
      { size: 'P', stock: 0 },
      { size: 'M', stock: 1 },
      { size: 'G', stock: 1 },
    ],
    photos: [
      {
        url: '/catalog/conjunto-cropped-tiras-azul-frente.jpg',
        alt: 'Conjunto Legging + Cropped Tiras Costas — frente',
      },
      {
        url: '/catalog/conjunto-cropped-tiras-azul-costas.jpg',
        alt: 'Conjunto Legging + Cropped Tiras Costas — costas',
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
    color: 'Verde Musgo (M)',
    description:
      'Conjunto versátil com blusa manga curta e calça flare de caimento elegante, ideal do treino ao casual. Disponível no tamanho M na cor Verde Musgo.',
    priceCents: 22990,
    salePriceCents: null,
    variants: [
      { size: 'P', stock: 0 },
      { size: 'M', stock: 1 },
      { size: 'G', stock: 0 },
    ],
    photos: [
      {
        url: '/catalog/conjunto-flare-verde.jpg',
        alt: 'Conjunto Calça Flare + Blusa Verde Musgo',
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
