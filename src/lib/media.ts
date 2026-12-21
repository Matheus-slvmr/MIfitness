import crypto from 'crypto'
import fs from 'fs/promises'
import path from 'path'
import { getStore } from '@netlify/blobs'

const BLOB_STORE_NAME = 'mi-fitness-media'
const LOCAL_UPLOADS_DIR = path.join(process.cwd(), '.local-data', 'uploads')

const ALLOWED_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
}

const MAX_BYTES = 5 * 1024 * 1024 // 5 MB

function useNetlifyBlobs(): boolean {
  return Boolean(process.env.NETLIFY || process.env.NETLIFY_BLOBS_CONTEXT || process.env.SITE_ID)
}

export async function saveUploadedImage(file: File): Promise<{ key: string; url: string }> {
  const ext = ALLOWED_TYPES[file.type]
  if (!ext) {
    throw new Error('Formato não suportado. Use JPG, PNG, WebP ou AVIF.')
  }
  if (file.size > MAX_BYTES) {
    throw new Error('A imagem deve ter no máximo 5 MB.')
  }

  const key = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`
  const buffer = await file.arrayBuffer()

  if (useNetlifyBlobs()) {
    const store = getStore(BLOB_STORE_NAME)
    await store.set(key, buffer, {
      metadata: { contentType: file.type },
    })
  } else {
    await fs.mkdir(LOCAL_UPLOADS_DIR, { recursive: true })
    await fs.writeFile(path.join(LOCAL_UPLOADS_DIR, key), Buffer.from(buffer))
    await fs.writeFile(
      path.join(LOCAL_UPLOADS_DIR, `${key}.meta.json`),
      JSON.stringify({ contentType: file.type }),
      'utf8',
    )
  }

  return { key, url: `/api/media/${key}` }
}

export async function readUploadedImage(
  key: string,
): Promise<{ data: ArrayBuffer; contentType: string } | null> {
  if (!/^[a-zA-Z0-9._-]+$/.test(key) || key.includes('..')) {
    return null
  }

  if (useNetlifyBlobs()) {
    const store = getStore(BLOB_STORE_NAME)
    const entry = await store.getWithMetadata(key, { type: 'arrayBuffer' })
    if (entry === null) return null
    const contentType =
      typeof entry.metadata?.contentType === 'string'
        ? entry.metadata.contentType
        : guessContentType(key)
    return { data: entry.data, contentType }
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
    const arrayBuffer = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength)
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
