import { env, waitUntil } from 'cloudflare:workers'
import { detallar } from './detalle'
import { contar, type Recuento } from './filtros'
import { leerDatos } from './guias'
import { slug, type Brecha, type Distintivos, type Empresa, type Resumen, type Riesgo } from './registro'

// El registro cabe en memoria y solo cambia con las migraciones. Se lee entero una vez por versión y
// se guarda en dos copias compactas en la caché de Cloudflare: el índice ligero (para portada,
// listas, sitemap y RSS) y los textos largos con fuentes (solo para fichas, historiales y MCP).
export interface Entidad extends Distintivos {
  id: string
  nombre: string
  sector: string
}

export interface Entrada extends Resumen {
  /** Letras de los datos expuestos, como «dneo». Ver cruzables en cruce.ts. */
  letras: string
  revision: string
  slug: string
  fechaMs: number
}

export interface Detalle {
  hechos: string
  respuesta: string
  consejo: string
  fuentes: [string, string][]
}

export interface Indice {
  enCatala: () => Indice
  version: string
  /** De la más reciente a la más antigua (mismo día: primero la última añadida). */
  brechas: Entrada[]
  entidades: Map<string, Entidad>
  porSlug: Map<string, Entrada>
  porEmpresa: Map<string, Entrada[]>
  totales: Recuento & { revision: string }
  // Vistas derivadas perezosas: solo se construyen si el isolate sirve una ruta que las necesita.
  porSector: () => Map<string, Entrada[]>
  porAnio: () => Map<string, Entrada[]>
  reiteradas: () => Set<string>
  empresasOrdenadas: () => Empresa[]
  anios: () => string[]
  sectores: () => string[]
  porRevision: () => Entrada[]
}

export interface Detalles {
  version: string
  porSlug: Map<string, Detalle>
}

type FilaEntidad = [
  id: string,
  nombre: string,
  sector: string,
  ibex35: string | null,
  gran_empresa: number,
  publica: 'empresa' | 'organismo' | null,
  participacion_publica: string | null,
  participacionCa: string | null,
]
type FilaIndice = [
  empresa: string,
  fecha: string,
  riesgo: Riesgo,
  resumen: string,
  titulo: string,
  datos: string,
  revision: string,
  revisar: string | null,
  resumenCa: string,
  tituloCa: string,
  datosCa: string,
  letras: string,
]
type FilaDetalle = [id: string, hechos: string, respuesta: string, consejo: string]
type FilaFuente = [id: string, titulo: string, url: string]

interface CopiaIndice {
  v: string
  e: FilaEntidad[]
  b: FilaIndice[]
}

interface CopiaDetalle {
  v: string
  b: FilaDetalle[]
  f: FilaFuente[]
}

interface Comprobacion {
  version: string
  hora: number
}

const intervaloSuave = 5 * 60_000
const intervaloDuro = 15 * 60_000
const formato = '3'
const alfabeticoEs = new Intl.Collator('es').compare
const alfabeticoCa = new Intl.Collator('ca').compare
const ultimaMigracion =
  "SELECT id || ' ' || applied_at version FROM d1_migrations ORDER BY id DESC LIMIT 1"
const sqlBrechas = `SELECT b.rowid, b.empresa, b.fecha, b.riesgo, b.resumen, b.titulo, b.hechos, b.datos, b.respuesta,
    b.consejo, b.revision, b.revisar, b.expuestos, r.ca resumenCa, t.ca tituloCa, d.ca datosCa
   FROM brechas b
   LEFT JOIN traducciones r ON r.original = b.resumen
   LEFT JOIN traducciones t ON t.original = b.titulo
   LEFT JOIN traducciones d ON d.original = b.datos`
const sqlEmpresas = `SELECT e.id, e.nombre, e.sector, e.ibex35, e.gran_empresa, e.publica, e.participacion_publica,
    p.ca participacionCa
   FROM empresas e LEFT JOIN traducciones p ON p.original = e.participacion_publica`
const sqlFuentes = 'SELECT empresa, fecha, orden, titulo, url FROM fuentes'

// La versión puede leerse de la réplica más cercana. Solo tiene efecto si se activan las réplicas de lectura en D1.
const dbLectura = () =>
  typeof env.DB.withSession === 'function' ? env.DB.withSession('first-unconstrained') : env.DB

// Cada centro de datos de Cloudflare comparte estas copias entre sus procesos.
// La clave usa la versión del formato y no BRECHAS_BUILD para conservar la caché entre despliegues de la web.
const cache = () => (caches as unknown as { default: Cache }).default
const clave = (nombre: string) =>
  `${import.meta.env.SITE}/_registro?${new URLSearchParams({ nombre, formato })}`
async function recuperar<T>(nombre: string) {
  try {
    const respuesta = await cache().match(clave(nombre))
    if (respuesta?.ok) return (await respuesta.json()) as T
  } catch {
    // Si la copia de borde no está disponible, se recupera de KV o D1.
  }
}
function guardar(nombre: string, datos: object) {
  const headers = { 'Cache-Control': 'public, s-maxage=604800' }
  waitUntil(cache().put(clave(nombre), Response.json(datos, { headers })))
}

let comprobacion: Comprobacion | undefined
let comprobando: Promise<void> | undefined
let refrescando: Promise<void> | undefined
let indiceMemoria: Indice | undefined
let detallesMemoria: Detalles | undefined
let cargandoIndice: Promise<Indice> | undefined
let cargandoDetalles: Promise<Detalles> | undefined
let cargandoDB: Promise<{ indice: CopiaIndice; detalle: CopiaDetalle }> | undefined
let kvSinDatosHasta = 0

function anotar(version: string, hora: number) {
  comprobacion = { version, hora }
  guardar('version', comprobacion)
}

async function recuperarKV<T>(nombre: string): Promise<T | undefined> {
  if (import.meta.env.DEV || Date.now() < kvSinDatosHasta) return undefined
  try {
    const valor = await env.AVISOS.get<T>('datos-' + nombre, { type: 'json', cacheTtl: 86400 })
    return valor ?? undefined
  } catch {
    return undefined
  }
}

async function versionDesdeKV(): Promise<string | undefined> {
  if (import.meta.env.DEV || Date.now() < kvSinDatosHasta) return undefined
  try {
    const valor = await env.AVISOS.get('datos-version', { cacheTtl: 60 })
    if (!valor) kvSinDatosHasta = Date.now() + intervaloDuro
    return valor ?? undefined
  } catch {
    return undefined
  }
}

function comprobar() {
  if (!comprobando) {
    comprobando = (async () => {
      const hora = Date.now()
      // Si scripts/datos.mjs --remoto publicó la versión en KV, se lee en el borde sin tocar D1.
      const desdeKv = await versionDesdeKV()
      if (desdeKv) {
        anotar(desdeKv, hora)
        return
      }
      const fila = await dbLectura().prepare(ultimaMigracion).first<{ version: string }>()
      anotar(fila!.version, hora)
    })().finally(() => {
      comprobando = undefined
    })
  }
  return comprobando
}

/** Versión de los datos. Un cambio tarda cinco minutos en verse y, si no hay visitas, quince como máximo. */
export async function version() {
  const edad = () => Date.now() - (comprobacion?.hora ?? 0)
  // En desarrollo, los cambios se ven al momento.
  if (import.meta.env.DEV) await comprobar()
  else if (edad() > intervaloSuave) {
    if (!refrescando) {
      refrescando = (async () => {
        const guardada = await recuperar<Comprobacion>('version')
        if (guardada && guardada.hora > (comprobacion?.hora ?? 0)) comprobacion = guardada
        if (edad() > intervaloDuro) {
          // Si la base de datos no responde, sirve la última copia conocida y lo reintenta en cinco minutos.
          await comprobar().catch((error) => {
            if (!comprobacion) throw error
            comprobacion = { ...comprobacion, hora: Date.now() }
          })
        } else if (edad() > intervaloSuave) {
          waitUntil(comprobar().catch(() => {}))
        }
      })().finally(() => {
        refrescando = undefined
      })
    }
    if (!comprobacion || edad() > intervaloDuro) await refrescando
    else waitUntil(refrescando.catch(() => {}))
  }
  return comprobacion!.version
}

type FilaBrechaDB = Omit<Brecha, keyof Distintivos | 'nombre' | 'fuentes'> & {
  rowid: number
  expuestos: string
  resumenCa: string | null
  tituloCa: string | null
  datosCa: string | null
}
interface FilaFuenteDB {
  empresa: string
  fecha: string
  orden: number
  titulo: string
  url: string
}

function cargarDesdeDB() {
  if (!cargandoDB) {
    cargandoDB = (async () => {
      const hora = Date.now()
      const { DB: db } = env
      // Siempre de la base principal: una réplica atrasada guardaría datos viejos con la versión nueva.
      // Sin ORDER BY en SQL: evita recorrer índices secundarios + lecturas aleatorias en D1 (~45 % menos rows_read).
      const [migracion, brechasRes, entidadesRes, fuentesRes] = await db.batch([
        db.prepare(ultimaMigracion),
        db.prepare(sqlBrechas),
        db.prepare(sqlEmpresas),
        db.prepare(sqlFuentes),
      ])
      const v = (migracion.results[0] as { version: string }).version
      const brechasRaw = brechasRes.results as FilaBrechaDB[]
      // rowid crece con cada alta: el mismo día, primero la última añadida.
      brechasRaw.sort((a, b) => (a.fecha < b.fecha ? 1 : a.fecha > b.fecha ? -1 : b.rowid - a.rowid))
      const fuentesPorCaso = Map.groupBy(fuentesRes.results as FilaFuenteDB[], (f) => slug(f))
      const fuentesOrdenadas: FilaFuente[] = []
      for (const [id, lista] of fuentesPorCaso) {
        if (lista.length > 1) lista.sort((a, b) => a.orden - b.orden)
        for (const f of lista) fuentesOrdenadas.push([id, f.titulo, f.url])
      }
      const indice: CopiaIndice = {
        v,
        e: (entidadesRes.results as (Entidad & { participacionCa: string | null })[]).map((e) => [
          e.id,
          e.nombre,
          e.sector,
          e.ibex35,
          e.gran_empresa,
          e.publica,
          e.participacion_publica,
          e.participacionCa ?? e.participacion_publica,
        ]),
        b: brechasRaw.map((b) => [
          b.empresa,
          b.fecha,
          b.riesgo,
          b.resumen,
          b.titulo,
          b.datos,
          b.revision,
          b.revisar,
          b.resumenCa ?? b.resumen,
          b.tituloCa ?? b.titulo,
          b.datosCa ?? b.datos,
          detallar(b.datos, leerDatos(b.expuestos)),
        ]),
      }
      const detalle: CopiaDetalle = {
        v,
        b: brechasRaw.map((b) => [slug(b), b.hechos, b.respuesta, b.consejo]),
        f: fuentesOrdenadas,
      }
      anotar(v, hora)
      guardar('i:' + v, indice)
      guardar('d:' + v, detalle)
      return { indice, detalle }
    })().finally(() => {
      cargandoDB = undefined
    })
  }
  return cargandoDB
}

function construirIndice(copia: CopiaIndice, ca = false): Indice {
  // Se comparte la lectura, no las filas ni los resultados de la búsqueda. Sin
  // estado global de idioma: dos visitas concurrentes pueden usar lenguas distintas.
  let catalan: Indice | undefined
  const alfabetico = ca ? alfabeticoCa : alfabeticoEs
  const entidades = new Map<string, Entidad>()
  for (const [
    id,
    nombre,
    sector,
    ibex35,
    gran_empresa,
    publica,
    participacion,
    participacionCa,
  ] of copia.e)
    entidades.set(id, {
      id,
      nombre,
      sector,
      ibex35,
      gran_empresa,
      publica,
      participacion_publica: ca ? participacionCa : participacion,
    })

  const brechas: Entrada[] = new Array(copia.b.length)
  const porSlug = new Map<string, Entrada>()
  const porEmpresa = new Map<string, Entrada[]>()
  let ultimaRevision = ''

  for (let i = 0; i < copia.b.length; i++) {
    const [
      empresa,
      fecha,
      riesgo,
      resumen,
      titulo,
      datos,
      revision,
      revisar,
      resumenCa,
      tituloCa,
      datosCa,
      letras,
    ] = copia.b[i]
    const entidad = entidades.get(empresa)!
    const id = empresa + '-' + fecha
    const entrada: Entrada = {
      empresa,
      nombre: entidad.nombre,
      ibex35: entidad.ibex35,
      gran_empresa: entidad.gran_empresa,
      publica: entidad.publica,
      participacion_publica: entidad.participacion_publica,
      fecha,
      riesgo,
      resumen: ca ? resumenCa : resumen,
      titulo: ca ? tituloCa : titulo,
      datos: ca ? datosCa : datos,
      letras,
      revision,
      revisar,
      slug: id,
      fechaMs: Date.parse(fecha),
    }
    brechas[i] = entrada
    porSlug.set(id, entrada)
    if (revision > ultimaRevision) ultimaRevision = revision

    let listaEmpresa = porEmpresa.get(empresa)
    if (!listaEmpresa) porEmpresa.set(empresa, (listaEmpresa = []))
    listaEmpresa.push(entrada)
  }

  let cacheSector: Map<string, Entrada[]> | undefined
  let cacheAnio: Map<string, Entrada[]> | undefined
  let cacheReiteradas: Set<string> | undefined
  let cacheEmpresas: Empresa[] | undefined
  let cacheAnios: string[] | undefined
  let cacheSectores: string[] | undefined
  let cacheRevision: Entrada[] | undefined

  const porAnio = () => {
    if (!cacheAnio) {
      cacheAnio = new Map()
      for (const b of brechas) {
        const anio = b.fecha.slice(0, 4)
        let lista = cacheAnio.get(anio)
        if (!lista) cacheAnio.set(anio, (lista = []))
        lista.push(b)
      }
    }
    return cacheAnio
  }

  return {
    enCatala: () => (catalan ??= construirIndice(copia, true)),
    version: copia.v,
    brechas,
    entidades,
    porSlug,
    porEmpresa,
    totales: { ...contar(brechas), revision: ultimaRevision },
    porSector: () => {
      if (!cacheSector) {
        cacheSector = new Map()
        for (const b of brechas) {
          const sector = entidades.get(b.empresa)!.sector
          let lista = cacheSector.get(sector)
          if (!lista) cacheSector.set(sector, (lista = []))
          lista.push(b)
        }
      }
      return cacheSector
    },
    porAnio,
    reiteradas: () => {
      if (!cacheReiteradas) {
        cacheReiteradas = new Set()
        for (const [id, casos] of porEmpresa) if (casos.length > 1) cacheReiteradas.add(id)
      }
      return cacheReiteradas
    },
    empresasOrdenadas: () => {
      if (!cacheEmpresas) {
        cacheEmpresas = []
        for (const [id, casos] of porEmpresa) {
          const { nombre, ibex35, gran_empresa, publica, participacion_publica } = entidades.get(id)!
          cacheEmpresas.push({
            id,
            nombre,
            ibex35,
            gran_empresa,
            publica,
            participacion_publica,
            brechas: casos.length,
            ultima: casos[0].fecha,
          })
        }
        cacheEmpresas.sort((a, b) => alfabetico(a.nombre, b.nombre))
      }
      return cacheEmpresas
    },
    anios: () => (cacheAnios ??= [...porAnio().keys()]),
    sectores: () =>
      (cacheSectores ??= [
        ...new Set([...porEmpresa.keys()].map((id) => entidades.get(id)!.sector)),
      ].sort(alfabetico)),
    porRevision: () =>
      (cacheRevision ??= brechas.toSorted((a, b) =>
        a.revision < b.revision ? 1 : a.revision > b.revision ? -1 : 0,
      )),
  }
}

function construirDetalles(copia: CopiaDetalle): Detalles {
  const fuentes = new Map<string, [string, string][]>()
  for (const [id, titulo, url] of copia.f) {
    let lista = fuentes.get(id)
    if (!lista) fuentes.set(id, (lista = []))
    lista.push([titulo, url])
  }
  const porSlug = new Map<string, Detalle>()
  for (const [id, hechos, respuesta, consejo] of copia.b)
    porSlug.set(id, { hechos, respuesta, consejo, fuentes: fuentes.get(id) ?? [] })
  return { version: copia.v, porSlug }
}

async function obtenerCopiaIndice(actual: string): Promise<CopiaIndice> {
  const enCache = await recuperar<CopiaIndice>('i:' + actual)
  if (enCache) return enCache
  const enKv = await recuperarKV<CopiaIndice>('i3:' + actual)
  if (enKv) {
    guardar('i:' + actual, enKv)
    return enKv
  }
  return (await cargarDesdeDB()).indice
}

async function obtenerCopiaDetalle(actual: string): Promise<CopiaDetalle> {
  const enCache = await recuperar<CopiaDetalle>('d:' + actual)
  if (enCache) return enCache
  const enKv = await recuperarKV<CopiaDetalle>('d:' + actual)
  if (enKv) {
    guardar('d:' + actual, enKv)
    return enKv
  }
  return (await cargarDesdeDB()).detalle
}

export async function leerIndice(ca = false): Promise<Indice> {
  const indice = await indiceBase()
  return ca ? indice.enCatala() : indice
}

async function indiceBase(): Promise<Indice> {
  if (!import.meta.env.DEV && !comprobacion) {
    // En un centro de datos sin «version» en caché, consulta KV o carga todo en una sola ida a D1.
    if (!cargandoIndice) {
      cargandoIndice = (async () => {
        comprobacion ??= await recuperar<Comprobacion>('version')
        if (!comprobacion) {
          const desdeKv = await versionDesdeKV()
          if (desdeKv) anotar(desdeKv, Date.now())
        }
        const copia = comprobacion && (await obtenerCopiaIndice(await version()))
        indiceMemoria = construirIndice(copia ?? (await cargarDesdeDB()).indice)
        return indiceMemoria
      })().finally(() => {
        cargandoIndice = undefined
      })
    }
    return cargandoIndice
  }
  const actual = await version()
  if (indiceMemoria?.version === actual) return indiceMemoria
  if (!cargandoIndice) {
    cargandoIndice = (async () => {
      indiceMemoria = construirIndice(await obtenerCopiaIndice(actual))
      return indiceMemoria
    })().finally(() => {
      cargandoIndice = undefined
    })
  }
  return cargandoIndice
}

export async function leerDetalles(): Promise<Detalles> {
  const actual = await version()
  if (detallesMemoria?.version === actual) return detallesMemoria
  if (!cargandoDetalles) {
    cargandoDetalles = (async () => {
      detallesMemoria = construirDetalles(await obtenerCopiaDetalle(actual))
      return detallesMemoria
    })().finally(() => {
      cargandoDetalles = undefined
    })
  }
  return cargandoDetalles
}

export function completarBrecha(entrada: Entrada, detalle: Detalle): Brecha {
  return { ...entrada, ...detalle }
}
