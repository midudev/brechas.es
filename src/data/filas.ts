import {
  cabecera,
  contar,
  ruta,
  sustantivo,
  vistas,
  type Filtros,
  type Recuento,
  type Vista,
} from './filtros'
import { categoriasDato, claveDeCategoria } from './categorias'
import { claveSector, elegirIdioma, nivel, localizar, sectorLocal } from './idioma'
import { esc } from './html'
import {
  fecha,
  miniatura,
  original,
  riesgos,
  slug,
  type Distintivos,
  type Empresa,
  type Resumen,
} from './registro'

type Caso = Omit<Resumen, 'titulo' | 'datos' | 'revisar'> & { revisar: string | null | boolean }

const iconoUse = (name: string, size: number) =>
  `<svg aria-hidden="true" width="${size}" height="${size}"><use href="#i-${name}"></use></svg>`

const logoHtml = (id: string, inmediata: boolean) => {
  const loading = inmediata ? 'eager' : 'lazy'
  const src = import.meta.env.PROD ? miniatura(id) : original(id)
  return `<img src="${esc(src)}" width="28" height="28" decoding="async" loading="${loading}" fetchpriority="low" alt="">`
}

export function pestanas(actual: Vista, filtros: Filtros, recuento: Recuento, ca: boolean) {
  return vistas
    .map((vista) => {
      const url = ruta(vista, vista === 'brechas' ? filtros : { ...filtros, orden: undefined }, ca)
      const nombre = sustantivo(vista, ca)
      const texto = nombre[0].toUpperCase() + nombre.slice(1)
      return `<a href="${esc(url)}"${vista === actual ? ' aria-current="true"' : ''}>${texto} <span>${recuento[vista]}</span></a>`
    })
    .join('')
}

/** Los enlaces a las listas de cada año, riesgo, sector y dato, con lo que hay en ellas. Sin las vacías. */
export function gruposExplorar(
  vista: Vista,
  sectores: string[],
  filtrar: (filtros: Filtros) => Caso[],
  ca: boolean,
) {
  const t = elegirIdioma(ca)
  const anios = [...new Set(filtrar({}).map((b) => b.fecha.slice(0, 4)))]
  const grupos: Record<string, [string, Filtros][]> = {
    [t('Año', 'Any')]: anios.map((anio) => [anio, { anio }]),
    [t('Riesgo', 'Risc')]: riesgos.map((riesgo) => [nivel(riesgo, ca), { riesgo }]),
    Sector: sectores
      .map((s): [string, Filtros] => [sectorLocal(s, ca), { sector: claveSector(s) }])
      .sort(([a], [b]) => a.localeCompare(b, ca ? 'ca' : 'es')),
    [t('Datos', 'Dades')]: categoriasDato.map((c) => [ca ? c.ca : c.es, { dato: claveDeCategoria(c) }]),
    Historial: [[t('Con más de una brecha', 'Amb més d’una bretxa'), { reiteradas: true }]],
  }
  const enlace = ([texto, filtros]: [string, Filtros]) => {
    const total = contar(filtrar(filtros))[vista]
    return total
      ? `<li><a href="${esc(ruta(vista, filtros, ca))}">${esc(texto)} <span>${total}</span></a></li>`
      : ''
  }
  return Object.entries(grupos)
    .map(
      ([titulo, enlaces]) =>
        `<div><dt>${titulo}</dt><dd><ul>${enlaces.map(enlace).join('')}</ul></dd></div>`,
    )
    .join('')
}

function leyendaHtml(empresas: (Distintivos & { revisar?: string | null | boolean })[], ca: boolean) {
  const t = elegirIdioma(ca)
  let pendiente = false
  let ibex = false
  let publica = false
  let factura = false
  let participada = false
  for (const e of empresas) {
    if (!pendiente && e.revisar) pendiente = true
    if (!ibex && e.ibex35) ibex = true
    if (!publica && e.publica) publica = true
    if (!factura && e.gran_empresa) factura = true
    if (!participada && e.participacion_publica) participada = true
    if (pendiente && ibex && publica && factura && participada) break
  }
  const items: [string, string][] = []
  if (pendiente) items.push(['pendiente', t('Alcance por confirmar', 'Abast per confirmar')])
  if (ibex) items.push(['ibex', 'IBEX 35'])
  if (publica) items.push(['publica', t('Sector público', 'Sector públic')])
  if (factura) items.push(['factura', 'Factura +1.000 M€'])
  if (participada) items.push(['participada', t('Participación pública', 'Participació pública')])
  if (!items.length) return ''
  return `<ul class="leyenda-lista" aria-hidden="true">${items
    .map(([clase, texto]) => `<li>${iconoUse(clase, 15)}${texto}</li>`)
    .join('')}</ul>`
}

function etiquetasIconosHtml(
  empresa: Distintivos & { nombre: string },
  porConfirmar: boolean,
  ca: boolean,
) {
  const t = elegirIdioma(ca)
  const { nombre, ibex35, gran_empresa, publica, participacion_publica } = empresa
  const partes: string[] = []
  if (porConfirmar)
    partes.push(
      `<span class="icono pendiente" role="img" aria-label="${t('Alcance por confirmar', 'Abast per confirmar')}">${iconoUse('pendiente', 17)}</span>`,
    )
  if (ibex35) {
    if (ibex35 === nombre)
      partes.push(
        `<span class="icono ibex-propia" role="img" aria-label="IBEX 35">${iconoUse('ibex', 17)}</span>`,
      )
    else {
      const d = esc(
        t(
          `Pertenece al grupo ${ibex35}, que forma parte del IBEX 35`,
          `Pertany al grup ${ibex35}, que forma part de l’IBEX 35`,
        ),
      )
      partes.push(
        `<span class="icono" role="img" aria-label="${d}" data-d="${d}">${iconoUse('ibex', 17)}</span>`,
      )
    }
  }
  if (publica) {
    const fija = publica === 'empresa' ? 'publica-empresa' : 'publica-organismo'
    const label = publica === 'empresa' ? 'Empresa pública' : t('Organismo público', 'Organisme públic')
    partes.push(
      `<span class="icono ${fija}" role="img" aria-label="${label}">${iconoUse('publica', 17)}</span>`,
    )
  }
  if (gran_empresa)
    partes.push(
      `<span class="icono factura" role="img" aria-label="Factura +1.000 M€">${iconoUse('factura', 17)}</span>`,
    )
  if (participacion_publica) {
    const d = esc(t('Participación pública: ', 'Participació pública: ') + participacion_publica)
    partes.push(
      `<span class="icono" role="img" aria-label="${d}" data-d="${d}">${iconoUse('participada', 17)}</span>`,
    )
  }
  return partes.length ? `<span class="etiquetas">${partes.join('')}</span>` : ''
}

// Solo se reutilizan las filas de datos inmutables, nunca la consulta ni los filtros.
// Al cambiar el índice (en el Worker o el navegador) se liberan sus entradas.
const diferidas = {
  es: new WeakMap<Caso | Empresa, string>(),
  ca: new WeakMap<Caso | Empresa, string>(),
}

function fila(dato: Caso | Empresa, inmediata: boolean, ca: boolean) {
  const cache = ca ? diferidas.ca : diferidas.es
  if (!inmediata) {
    const guardada = cache.get(dato)
    if (guardada) return guardada
  }
  const caso = 'empresa' in dato
  const logo = logoHtml(caso ? dato.empresa : dato.id, inmediata)
  const etiquetas = etiquetasIconosHtml(dato, caso && !!dato.revisar, ca)
  const nombre = `<strong>${logo}<span class="nombre">${esc(dato.nombre)}${etiquetas ? ' ' + etiquetas : ''}</span></strong>`
  const dia = caso ? dato.fecha : dato.ultima
  const tiempo = `<time datetime="${esc(dia)}">${fecha(dia, true, ca)}</time>`
  const html = caso
    ? `<a class="row grid" href="${localizar('/brecha/', ca)}${esc(slug(dato))}/">${tiempo}${nombre}<span class="data">${esc(dato.resumen)}</span><span class="risk level${riesgos.indexOf(dato.riesgo)}">${esc(nivel(dato.riesgo, ca))}</span></a>`
    : `<a class="row grid" href="${localizar('/empresa/', ca)}${esc(dato.id)}/">${nombre}<span>${Number(dato.brechas)}</span>${tiempo}</a>`
  if (!inmediata) cache.set(dato, html)
  return html
}

export function filasBrechas(brechas: Caso[], filtros: Filtros = {}, inmediatas = 6, ca = false) {
  const filas = brechas.map((b, i) => fila(b, i < inmediatas, ca)).join('')
  return `<div id="brechas">${leyendaHtml(brechas, ca)}${cabecera(filtros, ca)}${filas}</div>`
}

export function filasEmpresas(empresas: Empresa[], vista: 'empresas' | 'instituciones', ca = false) {
  const t = elegirIdioma(ca)
  const filas = empresas.map((e, i) => fila(e, i < 6, ca)).join('')
  const entidad = vista === 'empresas' ? 'Empresa' : t('Institución', 'Institució')
  return `<div id="empresas">${leyendaHtml(empresas, ca)}<div class="head grid"><span>${entidad}</span><span>${t('Brechas', 'Bretxes')}</span><span>${t('Último aviso', 'Darrer avís')}</span></div>${filas}</div>`
}
