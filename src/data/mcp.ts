import { leerDetalles, leerIndice, type Entrada } from './almacen'
import { contiene, normalizar, palabras } from './busqueda'
import { categoriasDato, expone } from './categorias'
import type { Riesgo } from './registro'

const niveles = { low: 'Bajo', medium: 'Medio', high: 'Alto', very_high: 'Muy alto' } as const
type Nivel = keyof typeof niveles
const nombres = Object.keys(niveles) as Nivel[]
const categorias = categoriasDato.map((categoria) => categoria.mcp)
const tiposDatos = categoriasDato.map((categoria) => `${categoria.mcp} (${categoria.es})`).join(', ')
const nivelInverso: Record<Riesgo, Nivel> = {
  Bajo: 'low',
  Medio: 'medium',
  Alto: 'high',
  'Muy alto': 'very_high',
}

const texto = { type: 'string' }
const dia = { type: 'string', format: 'date' }
const busqueda = { type: 'string', minLength: 1, maxLength: 100 }
const objeto = <T extends Record<string, object>>(
  properties: T,
  required = Object.keys(properties),
) => ({
  type: 'object',
  properties,
  required,
  additionalProperties: false,
})

// Sirve para consultar, no para copiar el registro: las búsquedas amplias dan un resumen y no pasan página. El
// texto completo solo sale al preguntar por una entidad concreta.
const maxResultados = 10
const maxDetalladas = 3

export const herramienta = {
  name: 'search_breaches',
  title: 'Search public breach notices',
  description:
    'Search the public brechas.es register of documented data breaches affecting people in Spain, newest notice first. Broad searches return a summary and the link of each notice, plus the total number of matches. To get the full text and its public sources, search for one organisation with company, using the exact name from a previous result. There is no pagination: narrow the search with more filters, including dataType for the category of exposed data. It is meant for lookups, not for bulk copies. Notice text and source titles are in their original language. The register covers a selection of publicly documented incidents.',
  inputSchema: objeto(
    {
      company: { ...busqueda, description: 'Words of a company or organisation name, in any order.' },
      dateFrom: { ...dia, description: 'Earliest notice or publication date, inclusive (YYYY-MM-DD).' },
      dateTo: { ...dia, description: 'Latest notice or publication date, inclusive (YYYY-MM-DD).' },
      risk: {
        type: 'string',
        enum: nombres,
        description: 'Editorial risk level estimated by brechas.es.',
      },
      dataType: {
        type: 'string',
        enum: categorias,
        description: `Category of exposed data identified in the notice: ${tiposDatos}.`,
      },
      affectedData: {
        ...busqueda,
        description:
          'Words in the published description of affected data. All of them must appear, in any order. Use Spanish terms such as DNI, IBAN or historia clínica.',
      },
      limit: {
        type: 'integer',
        minimum: 1,
        maximum: maxResultados,
        default: 5,
        description: 'Maximum number of notices to return.',
      },
    },
    [],
  ),
  outputSchema: objeto({
    notices: {
      type: 'array',
      items: objeto(
        {
          url: texto,
          company: texto,
          notifiedOn: { ...dia, description: 'Date of the documented notice or publication.' },
          risk: { type: 'string', enum: nombres },
          dataSummary: texto,
          title: texto,
          scopePending: {
            type: 'boolean',
            description: 'The register marks the scope of the data exposure as pending confirmation.',
          },
          whatHappened: {
            ...texto,
            description: 'Only when the search names one organisation, like the fields below.',
          },
          affectedData: texto,
          response: texto,
          advice: texto,
          sources: {
            type: 'array',
            items: objeto({
              title: texto,
              url: {
                type: ['string', 'null'],
                description:
                  'Null when the source is an email sent to customers and not published online.',
              },
            }),
          },
        },
        ['url', 'company', 'notifiedOn', 'risk', 'dataSummary', 'title', 'scopePending'],
      ),
    },
    total: {
      type: 'integer',
      description: 'Notices that match the search, including those not returned.',
    },
  }),
  annotations: { readOnlyHint: true, openWorldHint: true },
}

/** Argumentos que no cumplen el esquema. El mensaje se devuelve al cliente. */
export class ArgumentoInvalido extends Error {}

function leer(argumentos: Record<string, unknown>) {
  const exigir = (valido: boolean, mensaje: string) => {
    if (!valido) throw new ArgumentoInvalido(mensaje)
  }
  for (const nombre of Object.keys(argumentos))
    exigir(Object.hasOwn(herramienta.inputSchema.properties, nombre), `Unknown argument: ${nombre}.`)

  const buscado = (nombre: string) => {
    const valor = argumentos[nombre]
    if (valor === undefined) return []
    const buscadas = typeof valor === 'string' && valor.length <= 100 ? palabras(valor) : []
    exigir(buscadas.length > 0, `${nombre} must be search text of 1 to 100 characters.`)
    return buscadas
  }
  const fecha = (nombre: string) => {
    const valor = argumentos[nombre]
    if (valor === undefined) return undefined
    const iso = typeof valor === 'string' && /^\d{4}-\d\d-\d\d$/.test(valor) ? valor : ''
    const real = new Date(iso)
    // Date acepta días como el 30 de febrero y los pasa al mes siguiente.
    exigir(
      !Number.isNaN(real.getTime()) && real.toISOString().startsWith(iso),
      `${nombre} must be a valid date (YYYY-MM-DD).`,
    )
    return iso
  }
  const entero = (nombre: string, defecto: number, minimo: number, maximo: number) => {
    const valor = argumentos[nombre] === undefined ? defecto : argumentos[nombre]
    exigir(
      Number.isSafeInteger(valor) && (valor as number) >= minimo && (valor as number) <= maximo,
      `${nombre} must be an integer from ${minimo} to ${maximo}.`,
    )
    return valor as number
  }

  const { risk, dataType } = argumentos
  exigir(
    risk === undefined || nombres.includes(risk as Nivel),
    `risk must be one of: ${nombres.join(', ')}.`,
  )
  exigir(
    dataType === undefined || categorias.includes(dataType as string),
    `dataType must be one of: ${categorias.join(', ')}.`,
  )
  const filtros = {
    empresa: buscado('company'),
    datos: buscado('affectedData'),
    desde: fecha('dateFrom'),
    hasta: fecha('dateTo'),
    riesgo: risk === undefined ? undefined : niveles[risk as Nivel],
    categoria: categoriasDato.find((c) => c.mcp === dataType),
    limite: entero('limit', 5, 1, maxResultados),
  }
  const { desde, hasta } = filtros
  exigir(!desde || !hasta || desde <= hasta, 'dateFrom must be on or before dateTo.')
  return filtros
}

// Caché perezosa por ficha de los textos normalizados usados en búsquedas MCP.
const nombresNorm = new WeakMap<Entrada, string>()
const datosNorm = new WeakMap<Entrada, string>()
const nombreDe = (b: Entrada) => {
  let valor = nombresNorm.get(b)
  if (valor === undefined) nombresNorm.set(b, (valor = normalizar(b.nombre + ' ' + b.empresa)))
  return valor
}
const datosDe = (b: Entrada) => {
  let valor = datosNorm.get(b)
  if (valor === undefined) datosNorm.set(b, (valor = normalizar(b.resumen + '\n' + b.datos)))
  return valor
}

/**
 * Entidades de las que se da el texto completo. Si el nombre buscado encaja con muchas, como «ayuntamiento»,
 * solo la que se llama exactamente así: «ATA» también está dentro de otros nombres.
 */
function concretas(brechas: Entrada[], buscadas: string[]) {
  const encajan = new Map<string, string>()
  const encaja = contiene(buscadas)
  if (buscadas.length) for (const b of brechas) if (encaja(nombreDe(b))) encajan.set(b.empresa, b.nombre)
  if (encajan.size <= maxDetalladas) return new Set(encajan.keys())
  const exacto = buscadas.join(' ')
  return new Set(
    [...encajan].flatMap(([id, nombre]) => (palabras(nombre).join(' ') === exacto ? id : [])),
  )
}

export async function buscar(argumentos: Record<string, unknown>, site: URL) {
  const { empresa, datos, desde, hasta, riesgo, categoria, limite } = leer(argumentos)
  const { brechas } = await leerIndice()
  const enNombre = contiene(empresa)
  const enDatos = contiene(datos)
  const pagina: Entrada[] = []
  let total = 0

  // brechas está ordenado por fecha DESC: corta en cuanto baja de «desde».
  for (const b of brechas) {
    if (desde && b.fecha < desde) break
    if (hasta && b.fecha > hasta) continue
    if (riesgo && b.riesgo !== riesgo) continue
    if (categoria && !expone(b.letras, categoria)) continue
    if (empresa.length && !enNombre(nombreDe(b))) continue
    if (datos.length && !enDatos(datosDe(b))) continue
    if (total++ < limite) pagina.push(b)
  }

  const completas = concretas(brechas, empresa)
  const detalles = pagina.some((b) => completas.has(b.empresa))
    ? (await leerDetalles()).porSlug
    : undefined
  const completar = (b: Entrada) => {
    const { hechos, respuesta, consejo, fuentes } = detalles!.get(b.slug)!
    return {
      whatHappened: hechos,
      affectedData: b.datos,
      response: respuesta,
      advice: consejo,
      sources: fuentes.map(([title, url]) => ({ title, url: url || null })),
    }
  }
  return {
    notices: pagina.map((b) => ({
      url: `${site.origin}/brecha/${b.slug}/`,
      company: b.nombre,
      notifiedOn: b.fecha,
      risk: nivelInverso[b.riesgo],
      dataSummary: b.resumen,
      title: b.titulo,
      scopePending: b.revisar !== null,
      ...(completas.has(b.empresa) && completar(b)),
    })),
    total,
  }
}
