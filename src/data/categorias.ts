// Va aparte de cruce.ts, que lleva los dibujos y las guías, para no cargarlos en todas las páginas con buscador.

/** Tipo de dato expuesto por el que se puede filtrar. */
export interface CategoriaDato {
  /** La de `detallar` en detalle.ts. */
  letra: string
  /** El nombre en castellano da también la clave de la URL. */
  es: string
  ca: string
  /** Cómo sigue «Brechas de seguridad con…» en los títulos. */
  conEs: string
  conCa: string
  /** Valor estable del argumento dataType de MCP. */
  mcp: string
}

const categoria = (
  letra: string,
  mcp: string,
  es: string,
  ca: string,
  conEs: string,
  conCa: string,
): CategoriaDato => ({ letra, mcp, es, ca, conEs, conCa })

/** En el orden en que se muestran: primero los más peligrosos en malas manos. */
// prettier-ignore
export const categoriasDato = [
  categoria('d', 'dni-or-passport', 'DNI o pasaporte', 'DNI o passaport', 'DNI o pasaporte', 'DNI o passaport'),
  categoria('g', 'dni-copy', 'Copia del DNI', 'Còpia del DNI', 'copias del DNI', 'còpies del DNI'),
  categoria('c', 'password', 'Contraseña', 'Contrasenya', 'contraseñas', 'contrasenyes'),
  categoria('t', 'card', 'Tarjeta', 'Targeta', 'datos de tarjetas', 'dades de targetes'),
  categoria('i', 'bank-account', 'Cuenta bancaria', 'Compte bancari', 'cuentas bancarias', 'comptes bancaris'),
  categoria('s', 'health', 'Salud', 'Salut', 'datos de salud', 'dades de salut'),
  categoria('q', 'social-security', 'Seguridad Social', 'Seguretat Social', 'datos de la Seguridad Social', 'dades de la Seguretat Social'),
  categoria('n', 'name', 'Nombre', 'Nom', 'nombres', 'noms'),
  categoria('h', 'photo', 'Fotografía', 'Fotografia', 'fotografías', 'fotografies'),
  categoria('o', 'phone', 'Teléfono', 'Telèfon', 'teléfonos', 'telèfons'),
  categoria('e', 'email', 'Correo', 'Correu', 'correos', 'correus'),
  categoria('a', 'address', 'Dirección', 'Adreça', 'direcciones', 'adreces'),
  categoria('m', 'contact', 'Contacto', 'Contacte', 'datos de contacto', 'dades de contacte'),
  categoria('f', 'birth-date', 'Nacimiento', 'Naixement', 'fechas de nacimiento', 'dates de naixement'),
  categoria('x', 'sex-or-nationality', 'Sexo o nacionalidad', 'Sexe o nacionalitat', 'sexo o nacionalidad', 'sexe o nacionalitat'),
  categoria('l', 'work-or-education', 'Trabajo o estudios', 'Feina o estudis', 'datos de trabajo o estudios', 'dades de feina o estudis'),
  categoria('k', 'contracts', 'Contratos', 'Contractes', 'contratos', 'contractes'),
  categoria('p', 'purchases', 'Compras', 'Compres', 'datos de compras', 'dades de compres'),
  categoria('r', 'travel-bookings', 'Viajes y reservas', 'Viatges i reserves', 'viajes y reservas', 'viatges i reserves'),
  categoria('v', 'vehicle', 'Vehículo', 'Vehicle', 'datos de vehículos', 'dades de vehicles'),
]

/** Pasa un nombre a la forma que usa en las URL: «Cuenta bancaria» → «cuenta-bancaria». */
export const enClave = (nombre: string) =>
  nombre
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

export const claveDeCategoria = ({ es, ca }: CategoriaDato, enCatalan = false) =>
  enClave(enCatalan ? ca : es)

export const categoriaPorClave = (clave?: string | null) =>
  categoriasDato.find((c) => claveDeCategoria(c) === clave)

/**
 * Si una ficha con esas letras expone la categoría. La «m» solo está cuando la ficha no dice qué contacto es,
 * así que «Contacto» incluye también el teléfono, el correo y la dirección.
 */
export const expone = (letras: string, { letra }: CategoriaDato) =>
  letra === 'm' ? /[moea]/.test(letras) : letras.includes(letra)
