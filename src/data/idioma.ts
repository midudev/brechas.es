import { categoriasDato, claveDeCategoria } from './cruce.ts'
import type { Riesgo } from './registro.ts'

// Las claves y los identificadores del registro son estables. Solo se traducen los
// segmentos de navegación, nunca los nombres de las entidades ni la consulta.
export const seccionesCa = {
  '2026': '2026',
  brechas: 'bretxes',
  brecha: 'bretxa',
  empresas: 'empreses',
  empresa: 'empresa',
  instituciones: 'institucions',
  guias: 'guies',
  proveedores: 'proveidors',
  sanciones: 'sancions',
  plazos: 'terminis',
  estadisticas: 'estadistiques',
  cve: 'cve',
  'mis-empresas': 'les-meves-empreses',
  conectar: 'connectar',
  manifiesto: 'manifest',
  criterios: 'criteris',
  'aviso-legal': 'avis-legal',
  avisar: 'avisar',
  'sin-conexion': 'sense-connexio',
}
const guiasCa = {
  salud: 'salut',
  tarjeta: 'targeta',
  contrasena: 'contrasenya',
  telefono: 'telefon',
}
const riesgosCa: Record<Riesgo, string> = {
  'Muy alto': 'Molt alt',
  Alto: 'Alt',
  Medio: 'Mitjà',
  Bajo: 'Baix',
}
export const nivel = (riesgo: Riesgo, ca: boolean) => (ca ? riesgosCa[riesgo] : riesgo)

export const sectoresCa = new Map(
  Object.entries({
    Tecnología: 'Tecnologia',
    Salud: 'Salut',
    Administración: 'Administració',
    Energía: 'Energia',
    Seguros: 'Assegurances',
    Comercio: 'Comerç',
    Transporte: 'Transport',
    Servicios: 'Serveis',
    Alimentación: 'Alimentació',
    Telecomunicaciones: 'Telecomunicacions',
    Turismo: 'Turisme',
    Banca: 'Banca',
    Deporte: 'Esport',
    Pagos: 'Pagaments',
    Educación: 'Educació',
    Juego: 'Joc',
    Política: 'Política',
    Ocio: 'Lleure',
  }),
)
export const sectorLocal = (nombre: string, ca: boolean) =>
  ca ? (sectoresCa.get(nombre) ?? nombre) : nombre

export const claveSector = (sector: string) =>
  sector
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

const filtrosCa: string[][] = [
  ['reiteradas', 'reiterades'],
  ...Object.entries(riesgosCa).map(([es, ca]) => [
    'riesgo-' + claveSector(es),
    'risc-' + claveSector(ca),
  ]),
  ...Array.from(sectoresCa, ([es, ca]) => ['sector-' + claveSector(es), 'sector-' + claveSector(ca)]),
  ...categoriasDato.map((categoria) => [
    'dato-' + claveDeCategoria(categoria),
    'dada-' + claveDeCategoria(categoria, true),
  ]),
]

const diccionario = (invertir: boolean) => {
  const tabla = (pares: string[][]) => new Map(pares.map(([es, ca]) => (invertir ? [ca, es] : [es, ca])))
  const secciones = tabla(Object.entries(seccionesCa))
  const guias = tabla(Object.entries(guiasCa))
  const filtros = tabla(filtrosCa)
  return (ruta: string) => {
    const corte = ruta.search(/[?#]/)
    const partes = (corte < 0 ? ruta : ruta.slice(0, corte)).split('/')
    const seccion = partes[1]
    partes[1] = secciones.get(seccion) ?? seccion
    const base = invertir ? partes[1] : seccion
    if (base === 'guias' && partes[2]) partes[2] = guias.get(partes[2]) ?? partes[2]
    if (base === 'brechas' || base === 'empresas' || base === 'instituciones')
      for (let i = 2; i < partes.length; i++) partes[i] = filtros.get(partes[i]) ?? partes[i]
    return partes.join('/') + (corte < 0 ? '' : ruta.slice(corte))
  }
}

const alCatalan = diccionario(false)
const alCastellano = diccionario(true)
export const esCa = (ruta: string) => ruta === '/ca' || ruta.startsWith('/ca/')
export const sinIdioma = (ruta: string) => (esCa(ruta) ? alCastellano(ruta.slice(3) || '/') : ruta)

/** Solo para destinos internos de la web. Los recursos y las API conservan su URL. */
export const enCa = (ruta: string) => '/ca' + alCatalan(ruta)
export const localizar = (ruta: string, ca: boolean) => (ca ? enCa(ruta) : ruta)
export const elegirIdioma = (ca: boolean) => (es: string, cat: string) => (ca ? cat : es)
export function idioma({ pathname }: { pathname: string }) {
  const ca = esCa(pathname)
  return {
    ca,
    lang: ca ? 'ca' : 'es',
    enlace: (ruta: string) => localizar(ruta, ca),
    t: elegirIdioma(ca),
  }
}
