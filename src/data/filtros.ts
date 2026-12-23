import { tablaBrechas, tablaEmpresas } from './columnas-registro.ts'
import { riesgos, type Riesgo } from './registro.ts'
import { contarPaginas, ordenValido, paginaValida } from './tabla.ts'

/** Cada combinación de filtros tiene una única URL: /brechas/2026/riesgo-alto/sector-salud/reiteradas/?q=dni */
export interface Filtros {
  anio?: string
  riesgo?: Riesgo
  /** Clave del sector, como «administracion». */
  sector?: string
  reiteradas?: boolean
  q?: string
  /** Sin valor, el orden por defecto de la vista. */
  orden?: string
  /** Sin valor, la primera. */
  pagina?: number
}
export type Vista = 'brechas' | 'empresas'
export const vistaDe = (pathname: string): Vista =>
  pathname.startsWith('/empresas/') ? 'empresas' : 'brechas'

export const ordenDe = (vista: Vista, valor?: string | null) =>
  vista === 'empresas' ? ordenValido(tablaEmpresas, valor) : ordenValido(tablaBrechas, valor)

export const clave = (riesgo: Riesgo) => riesgo.toLowerCase().replace(' ', '-')
/** El sector tal como va en la URL: sin tildes, espacios ni mayúsculas. */
export const claveSector = (sector: string) =>
  sector
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
const esSector = (valor?: string | null) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(valor ?? '')
const riesgoDe = (valor?: string | null) => riesgos.find((r) => clave(r) === valor)
const esAnio = (valor?: string | null) => /^20\d\d$/.test(valor ?? '')

export function ruta(
  vista: Vista,
  { anio, riesgo, sector, reiteradas, q, orden, pagina }: Filtros = {},
) {
  const partes = [
    vista,
    anio,
    riesgo && 'riesgo-' + clave(riesgo),
    sector && 'sector-' + sector,
    reiteradas && 'reiteradas',
  ]
  const query = new URLSearchParams()
  if (q) query.set('q', q)
  if (orden) query.set('orden', orden)
  if (pagina && pagina > 1) query.set('pagina', String(pagina))
  return '/' + partes.filter(Boolean).join('/') + '/' + (query.size ? '?' + query : '')
}

/** Enlace de una pestaña: vuelve a la primera página, y cada vista tiene sus propios órdenes. */
export const rutaPestana = (destino: Vista, actual: Vista, filtros: Filtros) =>
  ruta(destino, {
    ...filtros,
    orden: destino === actual ? filtros.orden : undefined,
    pagina: undefined,
  })

/** La URL que se indexa: sin búsqueda ni orden. Cada página del orden por defecto tiene la suya. */
export const rutaCanonica = (vista: Vista, { q, orden, pagina, ...filtros }: Filtros) =>
  ruta(vista, { ...filtros, pagina: q || orden ? undefined : pagina })

/** Filtros de una URL. Devuelve null si el camino no existe. */
export function leer(vista: Vista, camino: string | undefined, query: URLSearchParams): Filtros | null {
  const filtros: Filtros = {
    q: query.get('q')?.trim().slice(0, 100) || undefined,
    orden: ordenDe(vista, query.get('orden')),
    pagina: paginaValida(query.get('pagina')),
  }
  for (const parte of camino?.split('/').filter(Boolean) ?? []) {
    const riesgo = parte.startsWith('riesgo-') && riesgoDe(parte.slice(7))
    const sector = parte.startsWith('sector-') && parte.slice(7)
    if (esAnio(parte) && !filtros.anio) filtros.anio = parte
    else if (riesgo && !filtros.riesgo) filtros.riesgo = riesgo
    else if (sector && esSector(sector) && !filtros.sector) filtros.sector = sector
    else if (parte === 'reiteradas' && !filtros.reiteradas) filtros.reiteradas = true
    else return null
  }
  // El formulario envía los filtros como parámetros; la página los redirige a su camino.
  if (esAnio(query.get('anio'))) filtros.anio = query.get('anio')!
  filtros.riesgo = riesgoDe(query.get('riesgo')) ?? filtros.riesgo
  if (esSector(query.get('sector'))) filtros.sector = query.get('sector')!
  filtros.reiteradas ||= query.has('reiteradas') || undefined
  return filtros
}

export const esCanonica = (url: URL, vista: Vista, filtros: Filtros) => {
  const destino = ruta(vista, filtros)
  const corte = destino.indexOf('?')
  return (
    url.pathname === (corte < 0 ? destino : destino.slice(0, corte)) &&
    !['anio', 'riesgo', 'sector', 'reiteradas'].some((campo) => url.searchParams.has(campo)) &&
    url.searchParams.get('q') !== '' &&
    url.searchParams.has('pagina') === !!filtros.pagina
  )
}

/** Páginas que ocupa una lista. */
export const paginasDe = (vista: Vista, total: number) =>
  contarPaginas(vista === 'empresas' ? tablaEmpresas : tablaBrechas, total)

/** Los nombres de los sectores permiten escribirlos con sus tildes y mayúsculas. */
export function describir(
  { anio, riesgo, sector, reiteradas }: Filtros,
  vista: Vista,
  sectores: string[],
) {
  return [
    riesgo && 'de riesgo ' + riesgo.toLowerCase(),
    anio && (riesgo ? 'en ' : 'de ') + anio,
    sector && 'del sector ' + (sectores.find((s) => claveSector(s) === sector) ?? sector),
    reiteradas && (vista === 'empresas' ? 'en más de una ocasión' : 'en empresas con varios casos'),
  ]
    .filter(Boolean)
    .join(' ')
}
