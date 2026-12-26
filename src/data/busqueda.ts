// La búsqueda del registro, igual en el Worker y en el navegador.

/** Minúsculas y sin tildes. Con texto ASCII evita NFD y la regex Unicode, que es lo más habitual. */
export function normalizar(s: string) {
  for (let i = 0; i < s.length; i++) {
    if (s.charCodeAt(i) > 127)
      return s.normalize('NFD').replace(/\p{M}/gu, '').replace(/[‘’]/g, "'").toLowerCase().trim()
  }
  return s.toLowerCase().trim()
}

// Las fichas suelen decir solo correo o tarjeta
const coletillas =
  /\b(corre[ou]s?|tar[jg]et(?:as?|es)) (?:electronic(?:os?|s)?|de (?:credit|debit)o?)\b/g

/**
 * Las palabras de la búsqueda, normalizadas y sin puntuación a los lados. Las comas y los puntos y coma
 * también separan: «dni,teléfono». Los símbolos sueltos solo cuentan si no hay ninguna palabra.
 */
export function palabras(q?: string) {
  if (!q) return []
  const texto = normalizar(q).replace(coletillas, '$1')
  const limpias = texto
    .split(/[\s,;]+/)
    .map((p) => p.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ''))
    .filter(Boolean)
  return limpias.length ? limpias : texto.split(/\s+/).filter(Boolean)
}

// Los nombres de las entidades no se traducen, así que el castellano y el catalán se mezclan
const equivalentes = [
  ['correo', 'correu', 'email', 'e-mail', 'mail'],
  ['contrasena', 'contrasenya', 'password'],
  ['telefono', 'telefon'],
  ['tarjeta', 'targeta'],
  ['direccion', 'adreca'],
  ['ayuntamiento', 'ajuntament'],
  ['universidad', 'universitat'],
]

/** La palabra en singular y en plural, también cuando en catalán cambia la vocal, como targeta y targetes */
const formas = (p: string) => [
  p,
  p + 's',
  p + 'es',
  p.replace(/s$/, ''),
  p.replace(/es$/, ''),
  p.replace(/es$/, 'a'),
  p.replace(/a$/, 'es'),
]

function variantes(p: string) {
  if (!/^[a-z-]{4,}$/.test(p)) return undefined
  const propias = formas(p)
  const grupo = equivalentes.find((g) => g.some((e) => propias.includes(e))) ?? []
  return new RegExp(`\\b(${[...propias, ...grupo.flatMap(formas)].join('|')})\\b`)
}

/** El texto, ya normalizado, tiene todas las palabras, en cualquier orden: «dni iberdrola» e «iberdrola dni». */
export function contiene(buscadas: string[]) {
  const patrones = buscadas.map(variantes)
  return (texto: string) => buscadas.every((p, i) => texto.includes(p) || !!patrones[i]?.test(texto))
}
