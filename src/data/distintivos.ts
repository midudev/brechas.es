// Iconos de las empresas y brechas en las listas, y su leyenda. La página tiene que definir el
// sprite SVG (`sprite` en Layout.astro).
import type { Distintivos } from './registro.ts'
import { esc } from './tabla.ts'

const icono = (nombre: string, lado: number) =>
  `<svg aria-hidden="true" width="${lado}" height="${lado}"><use href="#i-${nombre}"></use></svg>`

/** Solo explica los iconos que salen en las filas. */
export function leyenda(filas: (Distintivos & { revisar?: string | boolean | null })[]) {
  const items = [
    ['pendiente', 'Alcance por confirmar', filas.some((e) => e.revisar)],
    ['ibex', 'IBEX 35', filas.some((e) => e.ibex35)],
    ['publica', 'Sector público', filas.some((e) => e.publica)],
    ['factura', 'Factura +1.000 M€', filas.some((e) => e.gran_empresa)],
    ['participada', 'Participación pública', filas.some((e) => e.participacion_publica)],
  ] as const
  const lista = items.filter(([, , sale]) => sale)
  if (!lista.length) return ''
  return `<ul class="leyenda-lista" aria-hidden="true">${lista
    .map(([clase, texto]) => `<li>${icono(clase, 15)}${texto}</li>`)
    .join('')}</ul>`
}

/** Solo iconos, con el detalle al pasar el cursor. En las fichas, con texto, va Etiquetas.astro. */
export function etiquetas(empresa: Partial<Distintivos> & { nombre: string }, porConfirmar: boolean) {
  const { nombre, ibex35, gran_empresa, publica, participacion_publica } = empresa
  const fija = (clase: string, nombreIcono: string, texto: string) =>
    `<span class="icono ${clase}" role="img" aria-label="${texto}">${icono(nombreIcono, 17)}</span>`
  const conDetalle = (nombreIcono: string, detalle: string) =>
    `<span class="icono" role="img" aria-label="${esc(detalle)}" data-d="${esc(detalle)}">${icono(nombreIcono, 17)}</span>`
  const partes = [
    porConfirmar && fija('pendiente', 'pendiente', 'Alcance por confirmar'),
    ibex35 &&
      (ibex35 === nombre
        ? fija('ibex-propia', 'ibex', 'IBEX 35')
        : conDetalle('ibex', `Pertenece al grupo ${ibex35}, que forma parte del IBEX 35`)),
    publica &&
      (publica === 'empresa'
        ? fija('publica-empresa', 'publica', 'Empresa pública')
        : fija('publica-organismo', 'publica', 'Organismo público')),
    gran_empresa && fija('factura', 'factura', 'Factura +1.000 M€'),
    participacion_publica &&
      conDetalle('participada', 'Participación pública: ' + participacion_publica),
  ].filter(Boolean)
  return partes.length ? `<span class="etiquetas">${partes.join('')}</span>` : ''
}
