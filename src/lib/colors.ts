const COLOR_SWATCHES: Record<string, string> = {
  terra: '#8c3f2b',
  terracota: '#8c3f2b',
  preto: '#1e1b1a',
  preta: '#1e1b1a',
  roxo: '#7b2476',
  roxa: '#7b2476',
  marrom: '#4e3228',
  cacau: '#4e3228',
  'azul marinho': '#1c2a4a',
  marinho: '#1c2a4a',
  'azul bebe': '#9bc4e2',
  azul: '#2b548f',
  bordo: '#6d1d33',
  vinho: '#6d1d33',
  'verde musgo': '#2f4a37',
  verde: '#2f4a37',
  areia: '#d8c7b4',
  'areia rose': '#d4b5a7',
  avela: '#a37b63',
  bege: '#d9c5b2',
  nude: '#cfaf9a',
  off: '#f3efe9',
  'off white': '#f3efe9',
  branco: '#f7f5f2',
  branca: '#f7f5f2',
  rosa: '#d89aa8',
  rose: '#cfa09a',
  lilas: '#b19cd9',
  cinza: '#7a7a7a',
  grafite: '#434549',
  vermelho: '#a3262a',
  amarelo: '#d4a63a',
  laranja: '#c96535',
}

export function normalizeColorKey(name: string): string {
  return name
    .trim()
    .toLocaleLowerCase('pt-BR')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
}

export function getColorHex(name: string): string {
  const key = normalizeColorKey(name)
  if (COLOR_SWATCHES[key]) return COLOR_SWATCHES[key]
  for (const [token, hex] of Object.entries(COLOR_SWATCHES)) {
    if (key.includes(token)) return hex
  }
  return '#9a7b6c'
}

export function extractProductColors(
  colorField: string,
  variants: { color?: string }[],
  photos: { color?: string }[],
): string[] {
  const seen = new Map<string, string>()
  const add = (raw?: string) => {
    const clean = (raw ?? '').trim()
    if (!clean) return
    const key = normalizeColorKey(clean)
    if (!seen.has(key)) seen.set(key, clean)
  }

  for (const v of variants) add(v.color)
  for (const p of photos) add(p.color)

  if (seen.size === 0 && colorField.trim()) {
    for (const part of colorField.split(/[,·/]/)) {
      const cleaned = part.replace(/\([^)]*\)/g, '').trim()
      add(cleaned)
    }
  }

  return Array.from(seen.values())
}
