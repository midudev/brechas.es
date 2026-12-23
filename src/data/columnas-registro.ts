// Columnas de las listas del registro. Para que una se pueda ordenar basta con darle `orden`: la
// cabecera, las direcciones, la caché y el buscador del navegador salen de aquí.
import { etiquetas } from './distintivos.ts'
import { fecha, miniatura, original, riesgos, slug, type Distintivos, type Empresa } from './registro.ts'
import type { Riesgo } from './registro.ts'
import { esc, type Tabla } from './tabla.ts'

/** Filas de cada página en las dos listas. */
export const porPagina = 100

/** Lo que la lista muestra de cada brecha. El Worker y el navegador lo sacan de datos distintos. */
export interface FilaBrecha extends Distintivos {
  empresa: string
  nombre: string
  fecha: string
  riesgo: Riesgo
  resumen: string
  revisar: string | boolean | null
}

const alfabetico = /* @__PURE__ */ new Intl.Collator('es')
const comparar = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0)

function celdaEmpresa(
  id: string,
  empresa: Distintivos & { nombre: string },
  porConfirmar: boolean,
  diferida: boolean,
) {
  // Las miniaturas AVIF se generan al construir el sitio. En desarrollo se usa el original.
  const src = import.meta.env.PROD ? miniatura(id) : original(id)
  return (
    `<strong><img src="${src}" width="28" height="28" decoding="async" loading="${diferida ? 'lazy' : 'eager'}" fetchpriority="low" alt="">` +
    `<span class="nombre">${esc(empresa.nombre)} ${etiquetas(empresa, porConfirmar)}</span></strong>`
  )
}

const celdaFecha = (iso: string) => `<time datetime="${iso}">${fecha(iso, true)}</time>`

/** Llega de la más reciente a la más antigua. */
export const tablaBrechas: Tabla<FilaBrecha> = {
  id: 'brechas',
  porPagina,
  enlace: (b) => `/brecha/${slug(b)}/`,
  columnas: [
    {
      titulo: 'Fecha',
      celda: (b) => celdaFecha(b.fecha),
      orden: {
        comparar: (a, b) => comparar(a.fecha, b.fecha),
        primero: 'desc',
        asc: { valor: 'antiguas', texto: 'más antiguas primero' },
        desc: { valor: '', texto: 'más recientes primero' },
      },
    },
    {
      titulo: 'Empresa',
      celda: (b, diferida) => celdaEmpresa(b.empresa, b, !!b.revisar, diferida),
      orden: {
        comparar: (a, b) => alfabetico.compare(a.nombre, b.nombre),
        primero: 'asc',
        asc: { valor: 'empresa', texto: 'de la A a la Z' },
        desc: { valor: 'empresa-desc', texto: 'de la Z a la A' },
      },
    },
    {
      titulo: 'Datos afectados',
      clase: 'data',
      celda: (b) => `<span class="data">${esc(b.resumen)}</span>`,
    },
    {
      titulo: 'Riesgo',
      clase: 'col-riesgo',
      // El botón abre AyudaRiesgo.astro, que queda fuera de la lista porque el buscador la reescribe.
      extra:
        '<button type="button" class="ayuda" popovertarget="ayuda-riesgo" aria-label="Qué significa el riesgo">?</button>',
      celda: (b) => `<span class="risk level${riesgos.indexOf(b.riesgo)}">${b.riesgo}</span>`,
      orden: {
        // `riesgos` va del más alto al más bajo.
        comparar: (a, b) => riesgos.indexOf(b.riesgo) - riesgos.indexOf(a.riesgo),
        primero: 'desc',
        asc: { valor: 'menor-riesgo', texto: 'de menor a mayor' },
        desc: { valor: 'mayor-riesgo', texto: 'de mayor a menor' },
      },
    },
  ],
}

/** Llega por orden alfabético. */
export const tablaEmpresas: Tabla<Empresa> = {
  id: 'empresas',
  porPagina,
  enlace: (e) => `/empresa/${e.id}/`,
  columnas: [
    {
      titulo: 'Empresa',
      celda: (e, diferida) => celdaEmpresa(e.id, e, false, diferida),
      orden: {
        comparar: (a, b) => alfabetico.compare(a.nombre, b.nombre),
        primero: 'asc',
        asc: { valor: '', texto: 'de la A a la Z' },
        desc: { valor: 'nombre-desc', texto: 'de la Z a la A' },
      },
    },
    {
      titulo: 'Brechas',
      celda: (e) => `<span>${e.brechas}</span>`,
      orden: {
        comparar: (a, b) => a.brechas - b.brechas,
        primero: 'desc',
        asc: { valor: 'menos-brechas', texto: 'de menos a más' },
        desc: { valor: 'mas-brechas', texto: 'de más a menos' },
      },
    },
    {
      titulo: 'Último aviso',
      celda: (e) => celdaFecha(e.ultima),
      orden: {
        comparar: (a, b) => comparar(a.ultima, b.ultima),
        primero: 'desc',
        asc: { valor: 'antiguas', texto: 'más antiguos primero' },
        desc: { valor: 'recientes', texto: 'más recientes primero' },
      },
    },
  ],
}
