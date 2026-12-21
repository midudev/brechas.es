/** Una corrección de la ficha: el día y la nota que la explica. */
export type Cambio = [dia: string, nota: string]

/**
 * La corrección que anuncia la última revisión de la ficha, o null si se revisó sin anotar ningún cambio.
 * Los cambios van del más antiguo al más reciente.
 */
export function correccionAnunciada({ revision, cambios }: { revision: string; cambios: Cambio[] }) {
  const ultimo = cambios.at(-1)
  return ultimo?.[0] === revision ? ultimo : null
}
