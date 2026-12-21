CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  sku TEXT NOT NULL UNIQUE,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  category TEXT NOT NULL,
  color TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  price_cents INTEGER NOT NULL CHECK (price_cents > 0),
  sale_price_cents INTEGER CHECK (sale_price_cents IS NULL OR sale_price_cents > 0),
  variants_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  photos_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS coupons (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  percent INTEGER NOT NULL CHECK (percent >= 1 AND percent <= 100),
  active BOOLEAN NOT NULL DEFAULT TRUE,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS store_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  store_name TEXT NOT NULL,
  whatsapp_number TEXT NOT NULL,
  instagram_handle TEXT NOT NULL,
  announcement_bar TEXT NOT NULL,
  hero_eyebrow TEXT NOT NULL,
  hero_title TEXT NOT NULL,
  hero_highlight TEXT NOT NULL,
  hero_subtitle TEXT NOT NULL,
  hero_badge TEXT NOT NULL,
  hero_image_url TEXT NOT NULL,
  logo_url TEXT NOT NULL,
  checkout_note TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO store_settings (
  id, store_name, whatsapp_number, instagram_handle, announcement_bar,
  hero_eyebrow, hero_title, hero_highlight, hero_subtitle, hero_badge,
  hero_image_url, logo_url, checkout_note
) VALUES (
  1,
  'MI Fitness',
  '5562986365313',
  'mi.fitnesswear',
  'Moda fitness feminina · Pedidos pelo WhatsApp',
  'Coleção Essencial',
  'Movimento com',
  'estilo.',
  'Peças que acompanham seu ritmo, do treino à rotina. Vista-se para se sentir bem em cada movimento.',
  '',
  '/editorial/campanha.jpeg',
  '/editorial/logo.jpeg',
  'O pedido só é confirmado no atendimento. Frete e pagamento são combinados diretamente com a loja.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO products (
  id, name, sku, active, featured, category, color, description,
  price_cents, sale_price_cents, variants_json, photos_json, sort_order
) VALUES
(
  'prod-conjunto-short-nadador',
  'Conjunto Short + Top Nadador',
  'MI-001', TRUE, TRUE, 'Conjuntos', 'Terra (P) · Preto e Roxo (M)',
  'Conjunto em poliamida de alta compressão com cós alto anatômico e top nadador de sustentação confortável. Disponível no tamanho P na cor Terra e no tamanho M nas cores Preto e Roxo.',
  18990, NULL,
  '[{"size":"P","stock":1},{"size":"M","stock":2},{"size":"G","stock":0}]'::jsonb,
  '[{"url":"/editorial/campanha.jpeg","alt":"Conjunto Short + Top Nadador"}]'::jsonb,
  1
),
(
  'prod-conjunto-short-frente-unica',
  'Conjunto Short + Top Frente Única',
  'MI-002', TRUE, TRUE, 'Conjuntos', 'Marrom, Azul Marinho e Roxo (M)',
  'Conjunto short cintura alta com top frente única e detalhe torcido nas costas. Disponível no tamanho M nas cores Marrom, Azul Marinho e Roxo.',
  18990, NULL,
  '[{"size":"P","stock":0},{"size":"M","stock":3},{"size":"G","stock":0}]'::jsonb,
  '[{"url":"/catalog/conjunto-short-frente-unica-marrom-frente.jpg","alt":"Conjunto Short + Top Frente Única — frente"},{"url":"/catalog/conjunto-short-frente-unica-marrom-costas.jpg","alt":"Conjunto Short + Top Frente Única — costas"}]'::jsonb,
  2
),
(
  'prod-conjunto-legging-frente-unica',
  'Conjunto Legging + Top Frente Única',
  'MI-003', TRUE, TRUE, 'Conjuntos', 'Roxo (P) · Azul Bebê (M)',
  'Conjunto legging cintura alta com top frente única e detalhe nó nas costas. Tecido encorpado com zero transparência. Disponível no tamanho P na cor Roxo e no tamanho M na cor Azul Bebê.',
  21990, NULL,
  '[{"size":"P","stock":1},{"size":"M","stock":1},{"size":"G","stock":0}]'::jsonb,
  '[{"url":"/catalog/conjunto-legging-frente-unica-roxo-frente.jpg","alt":"Conjunto Legging + Top Frente Única — frente"},{"url":"/catalog/conjunto-legging-frente-unica-roxo-costas.jpg","alt":"Conjunto Legging + Top Frente Única — costas"}]'::jsonb,
  3
),
(
  'prod-macacao-alcinha',
  'Macacão Alcinha Costas Abertas',
  'MI-004', TRUE, TRUE, 'Macacões', 'Preto e Terra (M)',
  'Macacão fitness com alças finas cruzadas e recorte aberto nas costas. Modela o corpo com sustentação e conforto. Disponível no tamanho M nas cores Preto e Terra.',
  22990, NULL,
  '[{"size":"P","stock":0},{"size":"M","stock":2},{"size":"G","stock":0}]'::jsonb,
  '[{"url":"/catalog/macacao-alcinha-preto-frente.jpg","alt":"Macacão Alcinha Costas Abertas — frente"},{"url":"/catalog/macacao-alcinha-preto-costas.jpg","alt":"Macacão Alcinha Costas Abertas — costas"}]'::jsonb,
  4
),
(
  'prod-conjunto-legging-decote',
  'Conjunto Legging + Top Decote Costas',
  'MI-005', TRUE, TRUE, 'Conjuntos', 'Azul Marinho (P)',
  'Conjunto legging de cós alto com top de alças largas e decote em V nas costas. Disponível no tamanho P na cor Azul Marinho.',
  21990, NULL,
  '[{"size":"P","stock":1},{"size":"M","stock":0},{"size":"G","stock":0}]'::jsonb,
  '[{"url":"/catalog/conjunto-legging-decote-azul-marinho-frente.jpg","alt":"Conjunto Legging + Top Decote Costas Azul Marinho"}]'::jsonb,
  5
),
(
  'prod-macacao-manga-curta',
  'Macacão Manga Curta Costas Abertas',
  'MI-006', TRUE, FALSE, 'Macacões', 'Preto (G) · Marrom (M)',
  'Macacão manga curta com decote aberto nas costas. Conforto, estilo e caimento impecável para o treino. Disponível no tamanho G na cor Preto e no tamanho M na cor Marrom.',
  22990, NULL,
  '[{"size":"P","stock":0},{"size":"M","stock":1},{"size":"G","stock":1}]'::jsonb,
  '[{"url":"/catalog/macacao-manga-curta-preto-frente.jpg","alt":"Macacão Manga Curta Costas Abertas — frente"},{"url":"/catalog/macacao-manga-curta-preto-costas.jpg","alt":"Macacão Manga Curta Costas Abertas — costas"}]'::jsonb,
  6
),
(
  'prod-conjunto-cropped-tiras',
  'Conjunto Legging + Cropped Tiras Costas',
  'MI-007', TRUE, FALSE, 'Conjuntos', 'Azul Marinho (G) · Bordô (M)',
  'Conjunto legging cintura alta com cropped manga curta e tiras cruzadas nas costas. Disponível no tamanho G na cor Azul Marinho e no tamanho M na cor Bordô.',
  21990, NULL,
  '[{"size":"P","stock":0},{"size":"M","stock":1},{"size":"G","stock":1}]'::jsonb,
  '[{"url":"/catalog/conjunto-cropped-tiras-azul-frente.jpg","alt":"Conjunto Legging + Cropped Tiras Costas — frente"},{"url":"/catalog/conjunto-cropped-tiras-azul-costas.jpg","alt":"Conjunto Legging + Cropped Tiras Costas — costas"}]'::jsonb,
  7
),
(
  'prod-conjunto-flare-verde',
  'Conjunto Calça Flare + Blusa Manga Curta',
  'MI-008', TRUE, FALSE, 'Conjuntos', 'Verde Musgo (M)',
  'Conjunto versátil com blusa manga curta e calça flare de caimento elegante, ideal do treino ao casual. Disponível no tamanho M na cor Verde Musgo.',
  22990, NULL,
  '[{"size":"P","stock":0},{"size":"M","stock":1},{"size":"G","stock":0}]'::jsonb,
  '[{"url":"/catalog/conjunto-flare-verde.jpg","alt":"Conjunto Calça Flare + Blusa Verde Musgo"}]'::jsonb,
  8
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO coupons (id, code, percent, active, expires_at)
VALUES ('coupon-bemvinda10', 'BEMVINDA10', 10, TRUE, NULL)
ON CONFLICT (id) DO NOTHING;
