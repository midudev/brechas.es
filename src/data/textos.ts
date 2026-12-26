import { nivel } from './idioma.ts'
import { articleData, fecha, riesgos, type Brecha, type Resumen } from './registro.ts'

/** Google puede recortar los títulos y las descripciones más largos. */
export const limites = { titulo: 60, descripcion: 155 }
const marca = ' · brechas.es'

/** La primera opción que cabe. Van de la más completa a la más corta. */
export const elegir = (maximo: number, ...opciones: string[]) =>
  opciones.find((texto) => texto.length <= maximo) ?? opciones.at(-1)!

/** Añade el nombre de la web solo si cabe: Google ya lo muestra encima del título. */
export const conMarca = (titulo: string) => elegir(limites.titulo, titulo + marca, titulo)

const mesAnio = /* @__PURE__ */ new Intl.DateTimeFormat('es-ES', {
  timeZone: 'UTC',
  month: 'long',
  year: 'numeric',
})

const mesAny = /* @__PURE__ */ new Intl.DateTimeFormat('ca-ES', {
  timeZone: 'UTC',
  month: 'long',
  year: 'numeric',
})

// Los nombres que en una frase llevan artículo: «del Ayuntamiento de Murcia», «de la Universidad de Cádiz».
const conArticulo: [RegExp, string][] = [
  [
    /^(?:Ayuntamiento|Banco|Catastro|Centro|Club|Colegio|Consejo|Consell|Consorcio?|Departament|Gobierno|Grupo|Hospital|IES|Instituto?|Levante|Ministerio|Principado|PSOE|RCD?|Real Madrid|Recetario|Registro|Senado|Servei|Servicio)(?= |$)/,
    'del ',
  ],
  [
    /^(?:AEMPS|Agencia|Agència|Ciudad|Clínica|CNMC|Comunidad|Conferencia|Diócesis|Diputación|Dirección|EOI|Ertzaintza|Federación?|Fundación|Generalitat|Guardia|Joyería|Junta|Organización|Policía|Prisión|Real Federación|Real Sociedad|Región|Universidad|Universitat|Xunta)(?= |$)/,
    'de la ',
  ],
]
const vocalInicial = /^h?[aeiouàáèéíïòóúü]/i
const articuloDe = (nombre: string) => conArticulo.find(([patron]) => patron.test(nombre))?.[1]

/** Conserva el nombre registrado e introduce el artículo en «l’Agència», «la Universitat» o «el Consell». */
function articleCatala(nombre: string) {
  const articulo = articuloDe(nombre)
  if (!articulo) return ''
  if (vocalInicial.test(nombre) && !/^Universi|^Institució/.test(nombre)) return 'l’'
  return articulo === 'del ' ? 'el ' : 'la '
}

export function aEntitat(nombre: string) {
  const article = articleCatala(nombre)
  return (article === 'el ' ? 'al ' : 'a ' + article) + nombre
}

/** «de Endesa», «del Ayuntamiento de Murcia» o «de la Universidad de Cádiz». */
export function de(nombre: string, ca = false) {
  if (!ca) return (articuloDe(nombre) ?? 'de ') + nombre
  const article = articleCatala(nombre)
  if (!article) return (vocalInicial.test(nombre) ? 'd’' : 'de ') + nombre
  return (article === 'el ' ? 'del ' : 'de ' + article) + nombre
}

// Solo para el título. La ficha y sus datos estructurados mantienen el nombre completo.
function nombreCorto(nombre: string) {
  return nombre
    .replace('Colegio de Administradores de Fincas de Málaga y Melilla', 'Colegio de Administradores de Fincas Málaga-Melilla')
    .replace('Registro Informático Valenciano de Identificación Animal', 'RIVIA')
}

export function tituloBrecha(
  { nombre, fecha, resumen }: Pick<Resumen, 'nombre' | 'fecha' | 'resumen'>,
  ca = false,
  total = 1,
) {
  nombre = nombreCorto(nombre)
  const anio = fecha.slice(0, 4)
  const mes = (ca ? mesAny : mesAnio).format(new Date(fecha))
  // La misma entidad puede notificar varios incidentes incluso en el mismo mes.
  if (total > 1) {
    const dia = fecha.split('-').reverse().join('/')
    const tipo = ca ? 'bretxa' : 'brecha'
    return elegir(
      limites.titulo,
      `${nombre}: ${tipo} ${ca ? 'de seguretat' : 'de seguridad'} (${dia})`,
      `${nombre}: ${tipo} ${ca ? 'del' : 'del día'} ${dia}`,
      `${nombre}: ${tipo} (${dia})`,
      `${nombre} (${dia})`,
    )
  }
  if (ca) {
    const quien = de(nombre, true)
    return elegir(
      limites.titulo,
      `Bretxa de seguretat ${quien} (${anio}) · ${resumen}`,
      `Bretxa ${quien} (${anio}) · ${resumen}`,
      `Bretxa ${quien} · ${resumen}`,
      `Bretxa de seguretat ${quien} (${mes})`,
      `Bretxa ${quien} (${mes})`,
      `Bretxa ${quien} (${anio})`,
      `${nombre} · ${anio}`,
    )
  }
  const mesCorto = new Intl.DateTimeFormat('es-ES', { month: 'short', timeZone: 'UTC' }).format(new Date(fecha))
  const periodo = `${mesCorto.replace(/\.$/, '')}. ${anio}`
  return elegir(
    limites.titulo,
    `${nombre}: brecha de seguridad (${periodo}), qué datos y qué hacer`,
    `${nombre}: brecha de seguridad (${periodo}) y qué hacer`,
    `${nombre}: brecha de seguridad (${periodo})`,
    `Brecha ${de(nombre)} (${anio}) · ${resumen}`,
    `Brecha ${de(nombre)} · ${resumen}`,
    `Brecha de seguridad ${de(nombre)} (${mes})`,
    `Brecha ${de(nombre)} (${mes})`,
    `Brecha ${de(nombre)} (${anio})`,
    `${nombre} (${anio})`,
  )
}

const regexFrases = new Map<number, RegExp>()
/** Las frases enteras que caben en la descripción, si pasan del mínimo de caracteres. */
function frases(texto: string, minimo: number) {
  let patron = regexFrases.get(minimo)
  if (!patron) {
    patron = new RegExp(`^.{${minimo},}[.?!»](?= [\\p{Lu}\\d¿¡«])`, 'u')
    regexFrases.set(minimo, patron)
  }
  // Dos caracteres más para comprobar que tras el punto empieza otra frase.
  const inicio = texto.slice(0, limites.descripcion + 2)
  return inicio.match(patron)?.[0]
}

/** Los hechos completos o, si no caben, sus primeras frases, con el titular delante si hay sitio. */
export function descripcionBrecha({ hechos, titulo }: Pick<Brecha, 'hechos' | 'titulo'>, ca = false) {
  if (hechos.length <= limites.descripcion) return hechos
  return (
    frases(`${titulo}. ${hechos}`, titulo.length + 2) ??
    frases(hechos, 80) ??
    (ca
      ? elegir(
          limites.descripcion,
          `${titulo}. Consulta les dades afectades, la resposta de l’entitat i què pots fer.`,
          `${titulo}. Consulta les dades afectades i les fonts.`,
          `${titulo}.`,
        )
      : `${titulo}. Consulta los datos afectados, la respuesta y qué puedes hacer.`)
  )
}

export const tituloEmpresa = (entidad: string, ca = false) => {
  const nombre = nombreCorto(entidad)
  return ca
    ? elegir(
        limites.titulo,
        `Bretxes de seguretat ${de(nombre, ca)}: historial i dades afectades`,
        `Bretxes de seguretat ${de(nombre, ca)}: historial`,
        `Bretxes de seguretat ${de(nombre, ca)}`,
        `Bretxes ${de(nombre, ca)}`,
        `${nombre}: bretxes`,
      )
    : elegir(
        limites.titulo,
        `Brechas de seguridad ${de(nombre)}: historial y datos afectados`,
        `Brechas de seguridad ${de(nombre)}: historial`,
        `Brechas de seguridad ${de(nombre)}`,
        `Brechas ${de(nombre)}`,
        `${nombre}: brechas`,
      )

}

const lista = /* @__PURE__ */ new Intl.ListFormat('es')
const llista = /* @__PURE__ */ new Intl.ListFormat('ca')

/** «2 de riesgo alto y 5 de riesgo medio». */
export const porRiesgo = (casos: Pick<Resumen, 'riesgo'>[], ca = false) => {
  const conteo = [0, 0, 0, 0]
  for (const c of casos) conteo[riesgos.indexOf(c.riesgo)]++
  const partes: string[] = []
  for (let i = 0; i < riesgos.length; i++)
    if (conteo[i])
      partes.push(`${conteo[i]} de ${ca ? 'risc' : 'riesgo'} ${nivel(riesgos[i], ca).toLowerCase()}`)
  return (ca ? llista : lista).format(partes)
}

/** Resumen del historial de una empresa. Los casos van del más reciente al más antiguo. */
export function resumirHistorial(
  nombre: string,
  casos: Pick<Resumen, 'fecha' | 'riesgo'>[],
  ca = false,
) {
  const [ultimo] = casos
  const riesgo = nivel(ultimo.riesgo, ca).toLowerCase()
  if (ca) {
    const article = articleCatala(nombre)
    const entitat = article.charAt(0).toUpperCase() + article.slice(1) + nombre
    const ultima = fecha(ultimo.fecha, false, ca)
    if (casos.length === 1)
      return `${entitat} registra una bretxa documentada, amb avís ${articleData(ultimo.fecha, 'de')}${ultima} i risc estimat ${riesgo}.`
    const niveles = casos.every((c) => c.riesgo === ultimo.riesgo)
      ? `${casos.length === 2 ? 'totes dues' : 'totes'} de risc ${riesgo}`
      : porRiesgo(casos, ca)
    return `${entitat} registra ${casos.length} bretxes documentades entre ${articleData(casos.at(-1)!.fecha)}${fecha(casos.at(-1)!.fecha, false, ca)} i ${articleData(ultimo.fecha)}${ultima}: ${niveles}.`
  }
  if (casos.length === 1)
    return `${nombre} registra 1 brecha documentada, con aviso del ${fecha(ultimo.fecha)} y riesgo estimado ${riesgo}.`
  const niveles = casos.every((c) => c.riesgo === ultimo.riesgo)
    ? `${casos.length === 2 ? 'ambas' : 'todas'} de riesgo ${riesgo}`
    : porRiesgo(casos)
  return `${nombre} registra ${casos.length} brechas documentadas entre el ${fecha(casos.at(-1)!.fecha)} y el ${fecha(ultimo.fecha)}: ${niveles}.`
}

export function descripcionEmpresa(
  nombre: string,
  casos: Pick<Resumen, 'fecha' | 'riesgo'>[],
  historial: string | undefined = undefined,
  ca = false,
) {
  historial ??= resumirHistorial(nombre, casos, ca)
  if (ca)
    return elegir(
      limites.descripcion,
      historial + ' Consulta les dades afectades, les mesures i les fonts.',
      historial + ' Consulta les dades afectades i les fonts.',
      historial + ' Consulta les fonts.',
      historial,
      `${nombre} registra ${casos.length} bretxes documentades, la darrera ${articleData(casos[0].fecha, 'de')}${fecha(casos[0].fecha, false, ca)}. Consulta les dades afectades i les fonts.`,
      `${nombre}: ${casos.length} bretxes documentades. Darrer avís ${articleData(casos[0].fecha, 'de')}${fecha(casos[0].fecha, false, ca)}.`,
    )
  return elegir(
    limites.descripcion,
    historial + ' Consulta los datos afectados, las medidas y las fuentes.',
    historial + ' Consulta los datos afectados y las fuentes.',
    historial + ' Consulta las fuentes.',
    historial,
    `${nombre} registra ${casos.length} brechas documentadas, la última del ${fecha(casos[0].fecha)}. Consulta los datos afectados y las fuentes.`,
  )
}
