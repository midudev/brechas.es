import { datosConGuia } from './guias.ts'

const { salud, dni, tarjeta, iban, contrasena, contacto } = datosConGuia

/** Tipos de datos expuestos que se pueden filtrar, en el orden en que se muestran. */
export interface CategoriaDato {
  letra: string
  /** Nombre en castellano, también clave de la URL canónica. */
  es: string
  ca: string
  /** Identificador estable del argumento de MCP. */
  mcp: string
  /** Los más peligrosos en malas manos: van primero y en rojo. */
  delicado?: boolean
}

export const categoriasDato: CategoriaDato[] = [
  { letra: 'd', es: 'DNI o pasaporte', ca: 'DNI o passaport', mcp: 'dni-or-passport', delicado: true },
  { letra: 'g', es: 'Copia del DNI', ca: 'Còpia del DNI', mcp: 'dni-copy', delicado: true },
  { letra: 'c', es: 'Contraseña', ca: 'Contrasenya', mcp: 'password', delicado: true },
  { letra: 't', es: 'Tarjeta', ca: 'Targeta', mcp: 'card', delicado: true },
  { letra: 'i', es: 'Cuenta bancaria', ca: 'Compte bancari', mcp: 'bank-account', delicado: true },
  { letra: 's', es: 'Salud', ca: 'Salut', mcp: 'health', delicado: true },
  { letra: 'q', es: 'Seguridad Social', ca: 'Seguretat Social', mcp: 'social-security', delicado: true },
  { letra: 'n', es: 'Nombre', ca: 'Nom', mcp: 'name' },
  { letra: 'h', es: 'Fotografía', ca: 'Fotografia', mcp: 'photo' },
  { letra: 'o', es: 'Teléfono', ca: 'Telèfon', mcp: 'phone' },
  { letra: 'e', es: 'Correo', ca: 'Correu', mcp: 'email' },
  { letra: 'a', es: 'Dirección', ca: 'Adreça', mcp: 'address' },
  { letra: 'm', es: 'Contacto', ca: 'Contacte', mcp: 'contact' },
  { letra: 'f', es: 'Nacimiento', ca: 'Naixement', mcp: 'birth-date' },
  { letra: 'x', es: 'Sexo o nacionalidad', ca: 'Sexe o nacionalitat', mcp: 'sex-or-nationality' },
  { letra: 'l', es: 'Trabajo o estudios', ca: 'Feina o estudis', mcp: 'work-or-education' },
  { letra: 'k', es: 'Contratos', ca: 'Contractes', mcp: 'contracts' },
  { letra: 'p', es: 'Compras', ca: 'Compres', mcp: 'purchases' },
  { letra: 'r', es: 'Viajes y reservas', ca: 'Viatges i reserves', mcp: 'travel-bookings' },
  { letra: 'v', es: 'Vehículo', ca: 'Vehicle', mcp: 'vehicle' },
]

export interface Cruzable {
  letra: string
  nombre: string
  /** Trazado del icono, de 24 × 24. */
  icono: string
  /** Los más peligrosos en malas manos: van primero y en rojo. */
  delicado?: boolean
  /** Guía con lo que se puede hacer. */
  ruta?: string
}

const dibujos: Record<string, Pick<Cruzable, 'icono' | 'ruta'>> = {
  d: {
    icono: 'M3 5h18v14H3ZM10.5 10.5a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM5.5 16q3-3.5 6 0M14.5 10H18M14.5 14H18',
    ruta: dni.ruta,
  },
  g: {
    icono: 'M3 9h13v11H3ZM7 9V5h14v11h-5M6 13h7M6 16.5h4',
    ruta: dni.ruta,
  },
  c: {
    icono: 'M5 11h14v10H5ZM8 11V7.5a4 4 0 0 1 8 0V11M12 15v2',
    ruta: contrasena.ruta,
  },
  t: { icono: 'M3 5h18v14H3ZM3 10h18M6.5 15H11', ruta: tarjeta.ruta },
  i: {
    icono: 'M3.5 9.5 12 4l8.5 5.5ZM3.5 20h17M6 9.5V17m4-7.5V17m4-7.5V17m4-7.5V17',
    ruta: iban.ruta,
  },
  s: {
    icono: 'M12 20.5C5 15.5 3 12.5 3 9a4.7 4.7 0 0 1 9-2 4.7 4.7 0 0 1 9 2c0 3.5-2 6.5-9 11.5Z',
    ruta: salud.ruta,
  },
  q: { icono: 'M12 3 3.5 6v5c0 5 4 9 8.5 10 4.5-1 8.5-5 8.5-10V6ZM12 8.5v7M8.5 12h7' },
  n: { icono: 'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21c0-9 16-9 16 0' },
  h: { icono: 'M3 7h4l2-3h6l2 3h4v13H3ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z' },
  o: {
    icono: 'M8.5 2.5h7q1.5 0 1.5 1.5v16q0 1.5-1.5 1.5h-7Q7 21.5 7 20V4q0-1.5 1.5-1.5ZM11 18.5h2',
    ruta: contacto.ruta,
  },
  e: { icono: 'M3 5h18v14H3ZM3 6l9 7 9-7', ruta: contacto.ruta },
  a: {
    icono: 'M3 11.5 12 4l9 7.5M5.5 9.5V20h13V9.5M10 20v-6h4v6',
    ruta: contacto.ruta,
  },
  m: {
    icono: 'M4 4h16v13h-9l-4 4v-4H4ZM8 9h8M8 12.5h5',
    ruta: contacto.ruta,
  },
  f: { icono: 'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM3 10h18M8 3v4m8-4v4' },
  x: { icono: 'M8 4h12v16H8ZM8 8H4m4 4H4m4 4H4M11.5 9H17M11.5 13H17' },
  l: { icono: 'M4 8h16v11H4ZM9 8V5h6v3M4 13h16' },
  k: { icono: 'M6 3h8l4 4v14H6ZM14 3v4h4M9 12h6M9 16h6' },
  p: { icono: 'M5 8h14l1 13H4ZM8.5 11V7a3.5 3.5 0 0 1 7 0v4' },
  r: { icono: 'M4 8h16v12H4ZM9 8V4h6v4M8.5 8v12M15.5 8v12' },
  v: { icono: 'M3 17v-5l2.5-6h13L21 12v5ZM3 12h18M6 17v2.5M18 17v2.5M6.5 14.5h1M16.5 14.5h1' },
}

/**
 * Datos que se pueden juntar entre las brechas de varias empresas, en el orden en que se muestran.
 * La letra los abrevia en /datos/registro.json.
 */
export const cruzables: Cruzable[] = categoriasDato.map((categoria) => ({
  letra: categoria.letra,
  nombre: categoria.es,
  ...dibujos[categoria.letra],
  ...(categoria.delicado ? { delicado: true } : {}),
}))

export const datosCruzables = (ca: boolean) =>
  categoriasDato.map((categoria, i) => ({
    ...cruzables[i],
    nombre: ca ? categoria.ca : categoria.es,
  }))

export const claveCategoria = (nombre: string) =>
  nombre
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

export const claveDeCategoria = (categoria: CategoriaDato, ca = false) =>
  claveCategoria(ca ? categoria.ca : categoria.es)

export const categoriaPorClave = (clave?: string | null) =>
  categoriasDato.find((categoria) => claveDeCategoria(categoria) === clave)

export const categoriaPorMcp = (valor: string) =>
  categoriasDato.find((categoria) => categoria.mcp === valor)
