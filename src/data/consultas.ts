import { completarBrecha, leerDetalles, leerIndice, type Entrada, type Indice } from './almacen'
import { categoriaPorClave, expone } from './categorias'
import { contiene, normalizar, palabras } from './busqueda'
import { filasBrechas, filasEmpresas, gruposExplorar } from './filas'
import { sinResultados } from './sin-resultados'
import {
  claveSector,
  contar,
  esInstitucion,
  ordenar,
  textosListado,
  type Filtros,
  type Vista,
} from './filtros'
import { graves, type Brecha, type Empresa, type Resumen } from './registro'

export async function totales() {
  return (await leerIndice()).totales
}

export async function ultimas(cantidad: number, ca = false): Promise<Resumen[]> {
  return (await leerIndice(ca)).brechas.slice(0, cantidad)
}

/** Las de mayor riesgo del último mes. Con el mismo riesgo, primero la más reciente. */
export async function masGraves(ca = false): Promise<Resumen[]> {
  const desde = new Date(Date.now() - graves.dias * 864e5).toISOString().slice(0, 10)
  const { brechas } = await leerIndice(ca)
  const [primero, segundo] = graves.riesgos
  const mayores: Entrada[] = []
  const siguientes: Entrada[] = []
  // brechas está ordenado por fecha DESC: en cuanto baja de «desde», no hay más recientes.
  for (const b of brechas) {
    if (b.fecha < desde) break
    if (b.riesgo === primero) {
      mayores.push(b)
      if (mayores.length === graves.cantidad) return mayores
    } else if (b.riesgo === segundo && mayores.length + siguientes.length < graves.cantidad) {
      siguientes.push(b)
    }
  }
  return mayores.concat(siguientes).slice(0, graves.cantidad)
}

export async function recientesPorRevision(cantidad: number): Promise<Entrada[]> {
  return (await leerIndice()).porRevision().slice(0, cantidad)
}

export async function anios() {
  return (await leerIndice()).anios()
}

/** Nombres de los sectores del registro, por orden alfabético. */
export async function sectores() {
  return (await leerIndice()).sectores()
}

const gruposPorIndice = new WeakMap<Indice, Map<Vista, string>>()

export async function facetas(vista: Vista, ca = false) {
  const idx = await leerIndice(ca)
  let vistas = gruposPorIndice.get(idx)
  if (!vistas) gruposPorIndice.set(idx, (vistas = new Map()))
  let grupos = vistas.get(vista)
  if (!grupos) {
    grupos = gruposExplorar(vista, idx.sectores(), (filtros) => filtrarEn(idx, filtros), ca)
    vistas.set(vista, grupos)
  }
  return grupos
}

/** Una URL con un sector que no existe debe dar 404. */
export async function existeSector(clave?: string) {
  return !clave || (await sectores()).some((s) => claveSector(s) === clave)
}

// Los textos normalizados solo se calculan una vez por ficha: cada pulsación del buscador los recorre.
const textos = new WeakMap<Entrada, string>()
function textoDe(b: Entrada) {
  let texto = textos.get(b)
  if (texto === undefined) {
    texto = normalizar([b.nombre, b.empresa, b.resumen, b.datos, b.titulo].join(' '))
    textos.set(b, texto)
  }
  return texto
}

export async function filtrar(filtros: Filtros, ca = false) {
  return filtrarEn(await leerIndice(ca), filtros)
}

function filtrarEn(
  idx: Indice,
  { anio, riesgo, sector: clave, dato, reiteradas, q, orden }: Filtros,
): Entrada[] {
  const buscadas = palabras(q)
  const encaja = contiene(buscadas)
  const sector = clave && idx.sectores().find((s) => claveSector(s) === clave)
  const categoria = categoriaPorClave(dato)
  if (clave && !sector) return []
  if (dato && !categoria) return []
  const origen = anio ? (idx.porAnio().get(anio) ?? []) : idx.brechas
  if (!riesgo && !sector && !categoria && !reiteradas && !buscadas.length) return ordenar(origen, orden)

  const repetidas = reiteradas ? idx.reiteradas() : undefined
  const resultado = origen.filter(
    (b) =>
      (!riesgo || b.riesgo === riesgo) &&
      (!sector || idx.entidades.get(b.empresa)!.sector === sector) &&
      (!categoria || expone(b.letras, categoria)) &&
      (!repetidas || repetidas.has(b.empresa)) &&
      (!buscadas.length || encaja(textoDe(b))),
  )
  return ordenar(resultado, orden)
}

/** Empresas con su recuento completo, también cuando la lista está filtrada. */
export async function empresas(ca = false): Promise<Empresa[]> {
  return (await leerIndice(ca)).empresasOrdenadas()
}

// Las respuestas completas y parciales comparten las mismas filas y recuentos.
export async function listado(vista: Vista, filtros: Filtros, ca = false) {
  const [brechas, listaSectores] = await Promise.all([filtrar(filtros, ca), sectores()])
  const recuento = contar(brechas)
  const textos = textosListado(vista, filtros, listaSectores, recuento, ca)
  let entidades: Empresa[] = []
  let resultados: string
  if (!recuento[vista]) {
    const todas = await empresas(ca)
    const sinFiltros =
      filtros.q &&
      (filtros.anio || filtros.riesgo || filtros.sector || filtros.dato || filtros.reiteradas)
        ? (await filtrar({ q: filtros.q }, ca)).length
        : brechas.length
    resultados = sinResultados(vista, filtros, todas, sinFiltros, recuento, ca)
  } else if (vista === 'brechas') {
    resultados = filasBrechas(brechas, filtros, 6, ca)
  } else {
    const ids = new Set(brechas.map((b) => b.empresa))
    entidades = (await empresas(ca)).filter(
      (e) => ids.has(e.id) && esInstitucion(e) === (vista === 'instituciones'),
    )
    resultados = filasEmpresas(entidades, vista, ca)
  }
  return {
    ...textos,
    brechas,
    empresas: entidades,
    recuento,
    sectores: listaSectores,
    resultados,
    noindex: !!filtros.q || !recuento[vista],
  }
}

export async function ficha(id: string) {
  const idx = await leerIndice()
  const entrada = idx.porSlug.get(id)
  if (!entrada) return null
  const detalles = await leerDetalles()
  const brecha = completarBrecha(entrada, detalles.porSlug.get(id)!)
  return { brecha, total: idx.porEmpresa.get(entrada.empresa)!.length }
}

export async function historial(id: string) {
  const idx = await leerIndice()
  const empresa = idx.entidades.get(id)
  const entradas = idx.porEmpresa.get(id)
  if (!empresa || !entradas?.length) return null
  const detalles = await leerDetalles()
  const casos: Brecha[] = entradas.map((e) => completarBrecha(e, detalles.porSlug.get(e.slug)!))
  // Los casos del mismo sector, del más cercano en el tiempo al más lejano.
  const ref = entradas[0].fechaMs
  const casosSector = (idx.porSector().get(empresa.sector) ?? []).toSorted(
    (a, b) => Math.abs(a.fechaMs - ref) - Math.abs(b.fechaMs - ref) || (a.empresa < b.empresa ? -1 : 1),
  )
  return { ...empresa, casos, casosSector }
}

export async function indice() {
  return leerIndice()
}
