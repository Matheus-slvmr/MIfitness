import { readUploadedImage } from '@/lib/media'

export async function GET(
  _req: Request,
  context: { params: Promise<{ key: string }> },
) {
  const { key } = await context.params
  const result = await readUploadedImage(key)

  if (!result) {
    return new Response('Imagem não encontrada', { status: 404 })
  }

  return new Response(result.data, {
    status: 200,
    headers: {
      'Content-Type': result.contentType,
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  })
}
