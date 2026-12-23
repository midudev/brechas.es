import { tablaBrechas, tablaEmpresas, type FilaBrecha } from './columnas-registro.ts'
import { leyenda } from './distintivos.ts'
import { ruta, type Filtros, type Vista } from './filtros.ts'
import type { Empresa } from './registro.ts'
import { montar, type Estado } from './tabla.ts'

/** Una página de la lista, la misma en el Worker y en el buscador del navegador. */
export function lista(
  vista: Vista,
  filtros: Filtros,
  brechas: FilaBrecha[],
  empresas: Empresa[],
  inmediatas?: number,
) {
  const { orden, pagina } = filtros
  const direccion = (estado: Estado) =>
    ruta(vista, { ...filtros, orden: undefined, pagina: undefined, ...estado })
  const opciones = { orden, pagina, direccion, antes: leyenda, inmediatas }
  if (vista === 'empresas') {
    const { filas, ...resto } = montar(tablaEmpresas, empresas, opciones)
    return { ...resto, enlaces: filas.map(tablaEmpresas.enlace) }
  }
  const { filas, ...resto } = montar(tablaBrechas, brechas, opciones)
  return { ...resto, enlaces: filas.map(tablaBrechas.enlace) }
}
