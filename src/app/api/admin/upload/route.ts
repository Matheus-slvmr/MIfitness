import { isAdminAuthenticated } from '@/lib/auth'
import { saveUploadedImage } from '@/lib/media'

export async function POST(request: Request) {
  const authed = await isAdminAuthenticated()
  if (!authed) {
    return Response.json({ error: 'Não autorizado.' }, { status: 401 })
  }

  try {
    const formData = await request.formData()
    const file = formData.get('file')
    if (!(file instanceof File)) {
      return Response.json({ error: 'Selecione uma imagem válida.' }, { status: 400 })
    }

    const uploaded = await saveUploadedImage(file)
    return Response.json(uploaded, { status: 201 })
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Erro ao enviar a imagem.'
    return Response.json({ error: message }, { status: 400 })
  }
}
