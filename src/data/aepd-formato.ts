export type Tabla = Record<string, number>
export interface Punto {
  periodo: string
  valor: number
}
export interface SerieBase {
  mensual: Punto[]
  anual: Punto[]
}

// Total publicado por la AEPD o, si el año sigue abierto, la suma de sus meses.
export const totalAnual = ({ mensual, anual }: SerieBase, year: string) =>
  anual.find(({ periodo }) => periodo === year)?.valor ??
  mensual
    .filter(({ periodo }) => periodo.startsWith(year))
    .reduce((total, { valor }) => total + valor, 0)

// En un móvil de 360 px, los totales de seis cifras de más años se pisan.
const maximoAnios = 7

/**
 * Los meses que dibuja una gráfica y los huecos de su eje. Llega siempre a diciembre: si acabara en el último
 * mes, en enero no cabría el rótulo del año nuevo.
 */
export function ejeMensual<P extends Punto>(serie: P[]) {
  const [anio, mes] = serie.at(-1)!.periodo.split('-').map(Number)
  const mensual = serie.filter(({ periodo }) => Number(periodo.slice(0, 4)) > anio - maximoAnios)
  return { mensual, huecos: mensual.length + 12 - mes }
}

/** Cuántas veces el total del año anterior, si ya lo supera. En enero saldría «×0». */
export function vecesAnterior(serie: SerieBase, year: string) {
  const veces = totalAnual(serie, year) / totalAnual(serie, String(Number(year) - 1))
  return veces > 1 ? veces : undefined
}

export const ciber = 'Ciberincidente: '
export const ordenar = (tabla: Tabla) => Object.entries(tabla).sort((a, b) => b[1] - a[1])

const formato = new Intl.NumberFormat('es-ES')
const compacto = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 })
const proporcion = new Intl.NumberFormat('es-ES', { style: 'percent', maximumFractionDigits: 0 })
export const numero = (valor: number) => formato.format(valor)
export const decimal = (valor: number) => compacto.format(valor)
export const millones = (valor: number) => decimal(valor / 1e6)
export const porcentaje = (valor: number, total: number) =>
  (valor && valor / total < 0.01 ? '<' : '') +
  proporcion.format(valor ? Math.max(valor / total, 0.01) : 0)

// Formateadores cacheados: <Columnas /> los invoca 58 veces en cada render.
const formatos = (locale: string) => ({
  largo: new Intl.DateTimeFormat(locale, { timeZone: 'UTC', month: 'long', year: 'numeric' }),
  corto: new Intl.DateTimeFormat(locale, { timeZone: 'UTC', month: 'short', year: 'numeric' }),
  mes: new Intl.DateTimeFormat(locale, { timeZone: 'UTC', month: 'long' }),
})
const es = formatos('es-ES')
const cat = formatos('ca-ES')
export function nombreMes(mes: string, formatoMes: keyof typeof es = 'largo', ca = false) {
  return (ca ? cat : es)[formatoMes].format(new Date(mes + '-01T12:00:00Z'))
}

/** «de enero a noviembre de 2026». En enero no hay tramo: el acumulado es el del propio mes. */
export const tramoAnual = (mes: string, ca = false) =>
  mes.endsWith('-01')
    ? undefined
    : ca
      ? `de gener a ${nombreMes(mes, 'mes', true)} del ${mes.slice(0, 4)}`
      : `de enero a ${nombreMes(mes, 'mes')} de ${mes.slice(0, 4)}`

/** Para las referencias «de novembre», «d’agost» o «d’octubre del 2026». */
export const deMes = (mes: string) => (/^[ao]/.test(mes) ? 'd’' : 'de ') + mes

/** Condiciones generales de reutilización de la información del sector público estatal, las que aplica la AEPD. */
export const condiciones = 'https://datos.gob.es/es/aviso-legal'
export const descargas = { csv: '/datos/brechas-aepd.csv', json: '/datos/brechas-aepd.json' }
