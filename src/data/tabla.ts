// Tablas ordenables y paginadas, iguales en el Worker y en el navegador. No sabe nada de brechas: las
// columnas de cada tabla se declaran aparte y las direcciones las pone quien la pinta.

interface Sentido {
  /** Valor de ?orden=. Vacío en el orden por defecto de la tabla, que es en el que llegan las filas. */
  valor: string
  /** Cómo se lee, como «de mayor a menor». */
  texto: string
}

export interface Columna<T> {
  titulo: string
  /** Clase de la celda de la cabecera. */
  clase?: string
  /** HTML que sigue al título en la cabecera. */
  extra?: string
  /** HTML de la celda. `diferida` indica que la fila queda lejos y sus imágenes pueden esperar. */
  celda: (fila: T, diferida: boolean) => string
  /** Con esto, la columna se puede ordenar. */
  orden?: {
    /** De menor a mayor. Los empates conservan el orden por defecto. */
    comparar: (a: T, b: T) => number
    /** Sentido de la primera pulsación. */
    primero: 'asc' | 'desc'
    asc: Sentido
    desc: Sentido
  }
}

export interface Tabla<T> {
  id: string
  porPagina: number
  /** Dirección a la que lleva cada fila. */
  enlace: (fila: T) => string
  columnas: Columna<T>[]
}

export interface Estado {
  orden?: string
  pagina?: number
}

const entidades: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }
export const esc = (s: string) => s.replace(/[&<>"]/g, (c) => entidades[c])

function buscarOrden<T>(tabla: Tabla<T>, valor: string) {
  for (const { orden } of tabla.columnas)
    for (const sentido of ['asc', 'desc'] as const)
      if (orden?.[sentido].valor === valor) return { orden, sentido }
}

/** El valor de ?orden= si la tabla lo admite y no es el orden por defecto. */
export const ordenValido = <T>(tabla: Tabla<T>, valor?: string | null) =>
  valor && buscarOrden(tabla, valor) ? valor : undefined

/** El valor de ?pagina=. La primera página no lo lleva. */
export const paginaValida = (valor?: string | null) =>
  valor && /^[1-9]\d{0,4}$/.test(valor) && valor !== '1' ? Number(valor) : undefined

/** Recibe las filas en el orden por defecto de la tabla. No modifica la lista. */
export function ordenar<T>(tabla: Tabla<T>, filas: T[], valor?: string): T[] {
  const elegido = valor && buscarOrden(tabla, valor)
  if (!elegido) return filas
  const { orden, sentido } = elegido
  // El contrario del orden por defecto le da la vuelta a la lista entera, empates incluidos.
  if (!orden[sentido === 'asc' ? 'desc' : 'asc'].valor) return filas.toReversed()
  const signo = sentido === 'asc' ? 1 : -1
  return filas.toSorted((a, b) => signo * orden.comparar(a, b))
}

export const contarPaginas = (tabla: { porPagina: number }, total: number) =>
  Math.max(1, Math.ceil(total / tabla.porPagina))

export function cabecera<T>(tabla: Tabla<T>, actual = '', direccion: (estado: Estado) => string) {
  const celdas = tabla.columnas.map(({ titulo, clase, extra = '', orden }) => {
    let contenido = titulo
    if (orden) {
      const activo = (['asc', 'desc'] as const).find((s) => orden[s].valor === actual)
      const visible = activo ?? orden.primero
      const siguiente = activo ? (activo === 'asc' ? 'desc' : 'asc') : orden.primero
      const etiqueta = activo
        ? `${titulo}, ${orden[activo].texto}. Cambiar orden`
        : `Ordenar por ${titulo.toLowerCase()}, ${orden[visible].texto}`
      const clases = 'orden' + (activo ? ' activo' : '') + (visible === 'asc' ? ' asc' : '')
      // Al cambiar el orden se vuelve a la primera página.
      const href = direccion({ orden: orden[siguiente].valor || undefined })
      contenido = `<a class="${clases}" href="${esc(href)}" aria-label="${esc(etiqueta)}">${titulo} <span class="ic ic-down ic-14" aria-hidden="true"></span></a>`
      if (!clase && !extra) return contenido
    }
    return `<span${clase ? ` class="${clase}"` : ''}>${contenido}${extra}</span>`
  })
  return `<div class="head grid">${celdas.join('')}</div>`
}

/** Enlaces a la primera, la última y las páginas vecinas. Vacío si solo hay una. */
export function paginador(pagina: number, paginas: number, direccion: (pagina?: number) => string) {
  if (paginas < 2) return ''
  const enlace = (n: number, texto: string, atributos: string) =>
    `<a href="${esc(direccion(n > 1 ? n : undefined))}"${atributos}>${texto}</a>`
  const numeros = [...new Set([1, pagina - 1, pagina, pagina + 1, paginas])].filter(
    (n) => n >= 1 && n <= paginas,
  )
  const lista = numeros.map((n, i) => {
    const salto = i && n - numeros[i - 1] > 1 ? '<li aria-hidden="true">…</li>' : ''
    const actual = n === pagina ? ' aria-current="page"' : ''
    return `${salto}<li>${enlace(n, String(n), ` aria-label="Página ${n}"${actual}`)}</li>`
  })
  return (
    '<nav class="paginador" aria-label="Páginas">' +
    (pagina > 1 ? enlace(pagina - 1, 'Anterior', ' rel="prev"') : '') +
    `<ul>${lista.join('')}</ul>` +
    (pagina < paginas ? enlace(pagina + 1, 'Siguiente', ' rel="next"') : '') +
    '</nav>'
  )
}

interface Opciones<T> extends Estado {
  /** Dirección de la misma lista con otro orden u otra página. */
  direccion: (estado: Estado) => string
  /** HTML sobre la cabecera, a partir de las filas de la página. */
  antes?: (filas: T[]) => string
  /** Filas cuyas imágenes se cargan de inmediato. */
  inmediatas?: number
}

/** Ordena, corta la página y la pinta. Una página que no existe se queda en la última. */
export function montar<T>(tabla: Tabla<T>, todas: T[], opciones: Opciones<T>) {
  const { orden, direccion, antes, inmediatas = 6 } = opciones
  const paginas = contarPaginas(tabla, todas.length)
  const pagina = Math.min(opciones.pagina ?? 1, paginas)
  const inicio = (pagina - 1) * tabla.porPagina
  const filas = ordenar(tabla, todas, orden).slice(inicio, inicio + tabla.porPagina)
  const cuerpo = filas.map((fila, i) => {
    const celdas = tabla.columnas.map((columna) => columna.celda(fila, i >= inmediatas))
    return `<a class="row grid" href="${esc(tabla.enlace(fila))}">${celdas.join('')}</a>`
  })
  const html =
    `<div id="${tabla.id}">${antes?.(filas) ?? ''}${cabecera(tabla, orden, direccion)}${cuerpo.join('')}</div>` +
    paginador(pagina, paginas, (n) => direccion({ orden, pagina: n }))
  return { filas, pagina, paginas, html }
}
