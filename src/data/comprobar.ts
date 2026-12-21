// Comprobación de un correo en Have I Been Ransomed? (HIBR), de DarkEye. Solo se piden y se devuelven
// metadatos: qué fuente, cuándo y de dónde. Nunca los registros filtrados ni los enlaces a las webs de
// los grupos (.onion), que HIBR incluye en la respuesta y aquí se descartan.

export const servicio = 'https://haveibeenransom.com'
const maxCorreo = 254

export interface Fuente {
  /** Título de la publicación o de la brecha en la fuente. */
  titulo: string
  /** Dominio de la entidad afectada, si se conoce. */
  web: string | null
  /** Día en que se detectó la publicación, AAAA-MM-DD. */
  fecha: string | null
  /** Código de país de dos letras, si se conoce. */
  pais: string | null
  /** Grupo de ransomware que la publicó, si lo hay. */
  grupo: string | null
}

export interface Comprobacion {
  fuentes: Fuente[]
  /** Fuentes encontradas en total. La respuesta solo incluye la primera página. */
  total: number
}

/** El correo normalizado o null si no es una dirección completa. HIBR acepta coincidencias parciales. */
export function normalizarCorreo(valor: unknown) {
  if (typeof valor !== 'string') return null
  const correo = valor.trim().toLowerCase()
  if (correo.length > maxCorreo) return null
  return /^[^\s@/\\]{1,64}@[^\s@/\\]+\.[a-z]{2,}$/.test(correo) ? correo : null
}

const texto = (valor: unknown, max = 200) =>
  typeof valor === 'string' && valor.trim() ? valor.trim().slice(0, max) : null

function fuente(r: Record<string, unknown>): Fuente | null {
  const titulo = texto(r.post_title) ?? texto(r.website)
  if (!titulo) return null
  const web = texto(r.website, 120)
  const fecha = texto(r.discovered)?.slice(0, 10) ?? null
  const pais = texto(r.country)?.toUpperCase() ?? null
  return {
    titulo,
    web: web && /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(web) ? web.toLowerCase() : null,
    fecha: fecha && /^\d{4}-\d{2}-\d{2}$/.test(fecha) ? fecha : null,
    pais: pais && /^[A-Z]{2}$/.test(pais) ? pais : null,
    grupo: texto(r.group_name, 80),
  }
}

export class SinServicio extends Error {}
export class Limite extends Error {}

/** Consulta HIBR desde el Worker. El token nunca llega al navegador. */
export async function comprobar(correo: string, token: string): Promise<Comprobacion> {
  const respuesta = await fetch(`${servicio}/api/metadata/email/${encodeURIComponent(correo)}`, {
    headers: { Authorization: 'Bearer ' + token, Accept: 'application/json' },
    signal: AbortSignal.timeout(8000),
  })
  if (respuesta.status === 429) throw new Limite()
  if (!respuesta.ok) throw new SinServicio(String(respuesta.status))
  const datos: any = await respuesta.json()
  if (!datos?.success || !Array.isArray(datos.results)) return { fuentes: [], total: 0 }
  const fuentes = datos.results.flatMap((r: unknown) =>
    r && typeof r === 'object' ? (fuente(r as Record<string, unknown>) ?? []) : [],
  )
  const total = Number(datos.pagination?.total_sources)
  return { fuentes, total: Number.isInteger(total) && total >= fuentes.length ? total : fuentes.length }
}
