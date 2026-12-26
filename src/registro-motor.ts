import type { RegistroCliente } from 'virtual:registro-estatico'
import {
  clave,
  claveSector,
  contar,
  esInstitucion,
  esVista,
  leer,
  ordenar,
  resumirLista,
  ruta,
  textosListado,
  type Filtros,
  type Orden,
  type Vista,
} from './data/filtros'
import { riesgos, type Distintivos, type Riesgo, type Empresa } from './data/registro'
import { contiene, normalizar, palabras } from './data/busqueda'
import { filasBrechas, filasEmpresas, gruposExplorar, pestanas } from './data/filas'
import { categoriaPorClave, expone } from './data/categorias'
import { enCa, sinIdioma, idioma } from './data/idioma'
import { sinResultados } from './data/sin-resultados'
import { conMarca } from './data/textos'

const { ca, lang, enlace } = idioma(location)
const inicio = enlace('/')
const cambio = document.querySelector<HTMLAnchorElement>('#idioma')!
function actualizarIdioma(url: string) {
  const es = sinIdioma(url)
  cambio.href = ca ? es : enCa(es)
}
const buscador = document.querySelector<HTMLFormElement>('#buscador')!
const campo = <T extends HTMLElement>(id: string) => buscador.querySelector<T>('#' + id)!
const buscar = campo<HTMLInputElement>('buscar')
const filtrar = campo('filtrar')
const panel = campo('filtros')
const filtrosSelect = [...panel.querySelectorAll<HTMLSelectElement>('select')]
const year = campo<HTMLSelectElement>('year')
const risk = campo<HTMLSelectElement>('risk')
const sector = campo<HTMLSelectElement>('sector')
const dato = campo<HTMLSelectElement>('dato')
const reiteradas = campo<HTMLInputElement>('repite')

interface BrechaLocal extends Distintivos {
  empresa: string
  nombre: string
  fecha: string
  riesgo: Riesgo
  /** Clave del sector, como en la URL. */
  sector: string
  /** Letras de los datos expuestos, como «dneo». */
  letras: string
  resumen: string
  revisar: boolean
  texto: string
}

interface DatosLocales {
  brechas: BrechaLocal[]
  empresasOrdenadas: Empresa[]
  repetidas: Set<string>
  sectores: string[]
}

let promesaDatos: Promise<DatosLocales | null>

export function iniciar(indice: Promise<RegistroCliente | null>) {
  promesaDatos = indice
    .then((raw) => {
      if (!raw) return null
      const conteo = new Int32Array(raw.e.length)
      const ultima = new Array<string>(raw.e.length).fill('')
      const clavesSector = raw.e.map((e) => claveSector(e[6]))
      const brechas: BrechaLocal[] = new Array(raw.b.length)
      for (let i = 0; i < raw.b.length; i++) {
        const [ei, fechaIso, riesgoIdx, resumen, extraNorm, revisar, letras] = raw.b[i]
        const [id, nombre, ibex35, gran_empresa, publica, participacion_publica] = raw.e[ei]
        conteo[ei]++
        if (!ultima[ei]) ultima[ei] = fechaIso
        brechas[i] = {
          empresa: id,
          nombre,
          ibex35,
          gran_empresa,
          publica,
          participacion_publica,
          fecha: fechaIso,
          riesgo: riesgos[riesgoIdx],
          sector: clavesSector[ei],
          letras,
          resumen,
          revisar: !!revisar,
          texto: `${normalizar(`${nombre} ${id} ${resumen}`)} ${extraNorm}`,
        }
      }
      const repetidas = new Set<string>()
      const empresasOrdenadas: Empresa[] = []
      const alfabetico = new Intl.Collator(lang).compare
      for (let i = 0; i < raw.e.length; i++) {
        if (!conteo[i]) continue
        const [id, nombre, ibex35, gran_empresa, publica, participacion_publica] = raw.e[i]
        if (conteo[i] > 1) repetidas.add(id)
        empresasOrdenadas.push({
          id,
          nombre,
          ibex35,
          gran_empresa,
          publica,
          participacion_publica,
          brechas: conteo[i],
          ultima: ultima[i],
        })
      }
      empresasOrdenadas.sort((a, b) => alfabetico(a.nombre, b.nombre))
      return { brechas, empresasOrdenadas, repetidas, sectores: [...new Set(raw.e.map((e) => e[6]))] }
    })
    .catch(() => null)
}

const vistaActual = (): Vista =>
  (sinIdioma(new URL(buscador.action).pathname).split('/')[1] as Vista) || 'brechas'

function fijarOrden(orden?: Orden) {
  let hidden = buscador.querySelector<HTMLInputElement>('input[name="orden"]')
  if (orden) {
    if (!hidden) {
      hidden = document.createElement('input')
      hidden.type = 'hidden'
      hidden.name = 'orden'
      buscador.prepend(hidden)
    }
    hidden.value = orden
  } else hidden?.remove()
}

function filtrosFormulario(): Filtros {
  const campos = new FormData(buscador) as unknown as Record<string, string>
  return leer('', new URLSearchParams(campos))!
}

function filtrarLocal(datos: DatosLocales, filtros: Filtros) {
  const buscadas = palabras(filtros.q)
  const categoria = categoriaPorClave(filtros.dato)
  const filtradas: BrechaLocal[] = []
  for (const b of datos.brechas) {
    if (filtros.anio && !b.fecha.startsWith(filtros.anio)) continue
    if (filtros.riesgo && b.riesgo !== filtros.riesgo) continue
    if (filtros.sector && b.sector !== filtros.sector) continue
    if (categoria && !expone(b.letras, categoria)) continue
    if (filtros.reiteradas && !datos.repetidas.has(b.empresa)) continue
    if (!contiene(b.texto, buscadas)) continue
    filtradas.push(b)
  }
  return ordenar(filtradas, filtros.orden)
}

function renderLocal(datos: DatosLocales, vista: Vista, filtros: Filtros) {
  const porEmpresa = vista !== 'brechas'
  const filtradas = filtrarLocal(datos, filtros)
  const recuento = contar(filtradas)
  const { titulo, pagina, total, descripcion } = textosListado(
    vista,
    filtros,
    datos.sectores,
    recuento,
    ca,
  )
  const resumen = resumirLista(vista, filtradas, ca)
  const noindex = !!filtros.q || !recuento[vista]
  const url = ruta(vista, filtros, ca)
  const path = url.split('?')[0]
  const canonical = location.origin + path

  let resultadosHtml: string
  if (!recuento[vista]) {
    const sinFiltros =
      filtros.q &&
      (filtros.anio || filtros.riesgo || filtros.sector || filtros.dato || filtros.reiteradas)
        ? filtrarLocal(datos, { q: filtros.q }).length
        : filtradas.length
    resultadosHtml = sinResultados(vista, filtros, datos.empresasOrdenadas, sinFiltros, recuento, ca)
  } else if (porEmpresa) {
    const ids = new Set(filtradas.map((b) => b.empresa))
    const empresas = datos.empresasOrdenadas.filter(
      (e) => ids.has(e.id) && esInstitucion(e) === (vista === 'instituciones'),
    )
    resultadosHtml = filasEmpresas(empresas, vista, ca)
  } else {
    resultadosHtml = filasBrechas(filtradas, filtros, 6, ca)
  }

  const vistasHtml = pestanas(vista, filtros, recuento, ca)

  return { titulo, pagina, total, descripcion, resumen, noindex, canonical, resultadosHtml, vistasHtml }
}

function aplicarSeo(descripcion: string, noindex: boolean, canonical: string) {
  const seo = 'meta[name="description"],meta[name="robots"],link[rel="canonical"],link[hreflang]'
  document.head.querySelectorAll(seo).forEach((el) => el.remove())
  const frag = document.createDocumentFragment()
  const desc = document.createElement('meta')
  desc.name = 'description'
  desc.content = descripcion
  frag.append(desc)
  if (noindex) {
    const robots = document.createElement('meta')
    robots.name = 'robots'
    robots.content = 'noindex'
    frag.append(robots)
  } else {
    const link = document.createElement('link')
    link.rel = 'canonical'
    link.href = canonical
    const robots = document.createElement('meta')
    robots.name = 'robots'
    robots.content = 'max-image-preview:large'
    frag.append(link, robots)
    const es = sinIdioma(new URL(canonical).pathname)
    for (const [hreflang, href] of Object.entries({ es, ca: enCa(es), 'x-default': es })) {
      const alternativo = document.createElement('link')
      alternativo.rel = 'alternate'
      alternativo.hreflang = hreflang
      alternativo.href = href
      frag.append(alternativo)
    }
  }
  document.head.append(frag)
}

let peticionId = 0
let actual = location.pathname + location.search

// En la portada, la búsqueda sustituye las últimas brechas. Se guardan para reponerlas al borrarla.
const guardarPortada = () => {
  const guardados = ['vistas', 'resultados'].map((id) => {
    const el = document.getElementById(id)!
    return [el, [...el.childNodes]] as const
  })
  const titulo = document.title
  const descripcion = document.querySelector<HTMLMetaElement>('meta[name="description"]')!.content
  const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')!.href
  const url = actual
  return {
    url,
    reponer() {
      for (const [el, nodos] of guardados) el.replaceChildren(...nodos)
      document.getElementById('total')!.textContent = ''
      document.title = titulo
      actualizarIdioma(url)
      aplicarSeo(descripcion, false, canonical)
      document.querySelector<HTMLElement>('.todas')!.hidden = false
      actual = url
    },
  }
}
const portada = location.pathname === inicio ? guardarPortada() : undefined

export async function actualizar(
  escribiendo = false,
  historial = false,
  objetivo?: { vista: Vista; filtros: Filtros },
) {
  const vista = objetivo?.vista ?? vistaActual()
  const filtros = objetivo?.filtros ?? filtrosFormulario()
  let url = historial ? location.pathname + location.search : ruta(vista, filtros, ca)
  if (portada && url === ruta('brechas', {}, ca)) url = portada.url
  const turno = ++peticionId
  if (!historial && url === actual) return
  if (url === portada?.url) {
    portada.reponer()
    marcarMenu()
    history.replaceState(null, '', url)
    return
  }

  const datos = await promesaDatos
  if (turno !== peticionId) return
  if (!datos) {
    location.assign(url)
    return
  }

  const vistaFinal = historial ? (sinIdioma(location.pathname).split('/')[1] as Vista) || vista : vista
  const filtrosFinal = historial
    ? (leer(
        sinIdioma(location.pathname).split('/').filter(Boolean).slice(1).join('/'),
        new URLSearchParams(location.search),
      ) ?? filtros)
    : filtros
  const lista = renderLocal(datos, vistaFinal, filtrosFinal)
  const { titulo, pagina, total, descripcion, resumen, noindex, canonical } = lista
  const { resultadosHtml, vistasHtml } = lista
  const cambiar = () => {
    if (turno !== peticionId) return
    const h1 = document.getElementById('titulo')
    if (h1) h1.textContent = titulo
    document.getElementById('vistas')!.innerHTML = vistasHtml
    document.getElementById('resultados')!.innerHTML = resultadosHtml
    if (!escribiendo)
      document.getElementById('facetas')!.innerHTML = gruposExplorar(
        vistaFinal,
        datos.sectores,
        (f) => filtrarLocal(datos, f),
        ca,
      )
    // La portada no lo tiene.
    const parrafo = document.getElementById('resumen-lista')
    if (parrafo) parrafo.textContent = resumen
  }
  // Con el cajón de filtros abierto no hay fundido: la cabecera, con nombre propio en la transición,
  // se pintaría un instante por encima del cajón.
  const fundido =
    !escribiendo &&
    !panel.classList.contains('abierto') &&
    !matchMedia('(prefers-reduced-motion: reduce)').matches
  if (fundido && document.startViewTransition)
    await document.startViewTransition(cambiar).updateCallbackDone
  else cambiar()
  if (turno !== peticionId) return
  if (portada) {
    document.querySelector<HTMLElement>('.todas')!.hidden = true
    // La lista cambia de alto y debajo hay más secciones: si ya se había bajado, vuelve a su principio.
    const registro = document.getElementById('registro')!
    if (registro.getBoundingClientRect().top < 0) registro.scrollIntoView()
  }
  document.getElementById('total')!.textContent = total
  document.title = conMarca(pagina)
  aplicarSeo(descripcion, noindex, canonical)
  actualizarIdioma(url)
  buscador.action = ruta(vistaFinal, {}, ca)
  marcarMenu(vistaFinal)
  fijarOrden(vistaFinal === 'brechas' ? filtrosFinal.orden : undefined)
  filtrar.classList.toggle('active', filtrosSelect.some((f) => f.value) || reiteradas.checked)
  if (actual !== url) {
    actual = url
    // La primera búsqueda desde la portada deja una entrada para poder volver a ella.
    const sustituir = escribiendo && location.pathname !== inicio
    if (!historial) history[sustituir ? 'replaceState' : 'pushState'](null, '', actual)
  }
}

// El menú lateral marca la sección. Al filtrar se cambia de listado sin recargar la página.
function marcarMenu(vista?: Vista) {
  for (const enlace of document.querySelectorAll('#menu nav a')) {
    if (vista && enlace.getAttribute('href') === ruta(vista, {}, ca))
      enlace.setAttribute('aria-current', 'true')
    else enlace.removeAttribute('aria-current')
  }
}

export function navegarEnlace(href: string) {
  const destino = new URL(href)
  const partes = sinIdioma(destino.pathname).split('/').filter(Boolean)
  const [vista] = partes
  if (!esVista(vista)) return location.assign(href)
  const estado = leer(partes.slice(1).join('/'), destino.searchParams)
  if (!estado) return location.assign(href)
  void actualizar(false, false, { vista, filtros: estado })
}

export function alVolver() {
  if (actual === location.pathname + location.search) return
  if (portada && location.pathname === inicio) {
    peticionId++
    buscar.value = ''
    portada.reponer()
    marcarMenu()
    return
  }
  const partes = sinIdioma(location.pathname).split('/').filter(Boolean)
  const [vista] = partes
  const estado = leer(partes.slice(1).join('/'), new URLSearchParams(location.search))
  if (!esVista(vista) || !estado) return location.reload()
  buscador.action = ruta(vista, {}, ca)
  buscar.value = estado.q ?? ''
  year.value = estado.anio ?? ''
  risk.value = estado.riesgo ? clave(estado.riesgo) : ''
  sector.value = estado.sector ?? ''
  dato.value = estado.dato ?? ''
  reiteradas.checked = !!estado.reiteradas
  fijarOrden(vista === 'brechas' ? estado.orden : undefined)
  void actualizar(false, true, { vista, filtros: estado })
}
