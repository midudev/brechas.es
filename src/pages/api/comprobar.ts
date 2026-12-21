import type { APIRoute } from 'astro'
import { env } from 'cloudflare:workers'
import { comprobar, Limite, normalizarCorreo } from '../../data/comprobar'

export const prerender = false

// El correo llega en el cuerpo, nunca en la URL, y no se guarda ni se registra.
const responder = (status: number, cuerpo?: object) =>
  new Response(cuerpo ? JSON.stringify(cuerpo) : null, {
    status,
    headers: {
      'Cache-Control': 'no-store',
      'Content-Type': 'application/json; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
    },
  })

export const ALL: APIRoute = async ({ request, url }) => {
  const { HIBR_TOKEN, LIMITE_COMPROBAR } = env
  if (request.method !== 'POST') return responder(405)
  if (request.headers.get('origin') !== url.origin) return responder(403)
  if (!request.headers.get('content-type')?.startsWith('application/json')) return responder(415)
  if (Number(request.headers.get('content-length')) > 1024) return responder(413)
  if (!HIBR_TOKEN) return responder(503)
  try {
    const { success } = await LIMITE_COMPROBAR.limit({
      key: request.headers.get('cf-connecting-ip') || 'local',
    })
    if (!success) return responder(429)
    const cuerpo: any = await request.json().catch(() => null)
    const correo = normalizarCorreo(cuerpo?.correo)
    if (!correo) return responder(400)
    return responder(200, await comprobar(correo, HIBR_TOKEN))
  } catch (motivo) {
    return responder(motivo instanceof Limite ? 429 : 503)
  }
}
