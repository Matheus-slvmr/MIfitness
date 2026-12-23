import crypto from 'crypto'
import fs from 'fs/promises'
import path from 'path'
import { getDatabase } from '@netlify/database'

const LOCAL_UPLOADS_DIR = path.join(process.cwd(), '.local-data', 'uploads')

const ALLOWED_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
}

const MAX_BYTES = 4 * 1024 * 1024 // 4 MB

function hasNetlifyDatabase(): boolean {
  return Boolean(process.env.NETLIFY_DB_URL)
}

export async function saveUploadedImage(
  file: File,
): Promise<{ key: string; url: string }> {
  const ext = ALLOWED_TYPES[file.type]
  if (!ext) {
    throw new Error('Formato não suportado. Use JPG, PNG, WebP ou AVIF.')
  }
  if (file.size > MAX_BYTES) {
    throw new Error('A imagem deve ter no máximo 4 MB.')
  }

  const key = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`
  const arrayBuffer = await file.arrayBuffer()
  const buffer = Buffer.from(arrayBuffer)

  if (hasNetlifyDatabase()) {
    const db = getDatabase()
    const dataBase64 = buffer.toString('base64')
    await db.sql`
      INSERT INTO media_files (key, content_type, data_base64)
      VALUES (${key}, ${file.type}, ${dataBase64})
    `
  } else {
    await fs.mkdir(LOCAL_UPLOADS_DIR, { recursive: true })
    await fs.writeFile(path.join(LOCAL_UPLOADS_DIR, key), buffer)
    await fs.writeFile(
      path.join(LOCAL_UPLOADS_DIR, `${key}.meta.json`),
      JSON.stringify({ contentType: file.type }),
      'utf8',
    )
  }

  return { key, url: `/api/media/${key}` }
}

type DbMediaRow = {
  content_type: string
  data_base64: string
}

export async function readUploadedImage(
  key: string,
): Promise<{ data: ArrayBuffer; contentType: string } | null> {
  if (!/^[a-zA-Z0-9._-]+$/.test(key) || key.includes('..')) {
    return null
  }

  if (hasNetlifyDatabase()) {
    try {
      const db = getDatabase()
      const [row] = await db.sql<DbMediaRow>`
        SELECT content_type, data_base64
        FROM media_files
        WHERE key = ${key}
        LIMIT 1
      `
      if (!row) return null
      const buf = Buffer.from(row.data_base64, 'base64')
      const arrayBuffer = buf.buffer.slice(
        buf.byteOffset,
        buf.byteOffset + buf.byteLength,
      )
      return {
        data: arrayBuffer,
        contentType: row.content_type || guessContentType(key),
      }
    } catch {
      return null
    }
  }

  try {
    const filePath = path.join(LOCAL_UPLOADS_DIR, key)
    const buf = await fs.readFile(filePath)
    let contentType = guessContentType(key)
    try {
      const metaRaw = await fs.readFile(`${filePath}.meta.json`, 'utf8')
      const meta = JSON.parse(metaRaw) as { contentType?: string }
      if (meta.contentType) contentType = meta.contentType
    } catch {
      // ignore missing meta
    }
    const arrayBuffer = buf.buffer.slice(
      buf.byteOffset,
      buf.byteOffset + buf.byteLength,
    )
    return { data: arrayBuffer, contentType }
  } catch {
    return null
  }
}

function guessContentType(key: string): string {
  const lower = key.toLowerCase()
  if (lower.endsWith('.png')) return 'image/png'
  if (lower.endsWith('.webp')) return 'image/webp'
  if (lower.endsWith('.avif')) return 'image/avif'
  return 'image/jpeg'
}
