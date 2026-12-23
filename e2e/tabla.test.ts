import { expect, test } from 'bun:test'
import { leer, ruta, rutaCanonica, rutaPestana } from '../src/data/filtros'
import { montar, ordenar, ordenValido, paginaValida, paginador, type Tabla } from '../src/data/tabla'
import { tablaBrechas, tablaEmpresas } from '../src/data/columnas-registro'

// Una tabla que no es del registro: el módulo sirve para cualquiera.
interface Multa {
  id: number
  importe: number
}
const multas: Tabla<Multa> = {
  id: 'multas',
  porPagina: 10,
  enlace: (m) => `/multa/${m.id}/`,
  columnas: [
    {
      titulo: 'Número',
      celda: (m) => `<b>${m.id}</b>`,
      orden: {
        comparar: (a, b) => a.id - b.id,
        primero: 'asc',
        asc: { valor: '', texto: 'de menor a mayor' },
        desc: { valor: 'ultimas', texto: 'de mayor a menor' },
      },
    },
    {
      titulo: 'Importe',
      celda: (m) => `<i>${m.importe}</i>`,
      orden: {
        comparar: (a, b) => a.importe - b.importe,
        primero: 'desc',
        asc: { valor: 'baratas', texto: 'de menor a mayor' },
        desc: { valor: 'caras', texto: 'de mayor a menor' },
      },
    },
    { titulo: 'Nota', celda: () => '<u></u>' },
  ],
}
const filas = Array.from({ length: 25 }, (_, i) => ({ id: i + 1, importe: i % 3 }))
const ids = (lista: Multa[]) => lista.map((m) => m.id)
const direccion = ({ orden, pagina }: { orden?: string; pagina?: number }) =>
  '/multas/' + (orden ?? '') + (pagina ? '/' + pagina : '')

test('ordena en los dos sentidos y los empates conservan el orden por defecto', () => {
  const pocas = filas.slice(0, 6)
  expect(ids(ordenar(multas, pocas, 'caras'))).toEqual([3, 6, 2, 5, 1, 4])
  expect(ids(ordenar(multas, pocas, 'baratas'))).toEqual([1, 4, 2, 5, 3, 6])
  expect(ids(ordenar(multas, pocas, 'ultimas'))).toEqual([6, 5, 4, 3, 2, 1])
  expect(ids(ordenar(multas, pocas))).toEqual([1, 2, 3, 4, 5, 6])
  expect(ids(pocas)).toEqual([1, 2, 3, 4, 5, 6])
})

test('entre todas las páginas salen todas las filas una vez', () => {
  const paginas = [1, 2, 3].map((pagina) => montar(multas, filas, { pagina, direccion }))
  expect(paginas.map((p) => p.filas.length)).toEqual([10, 10, 5])
  expect(paginas.flatMap((p) => ids(p.filas))).toEqual(ids(filas))
  expect(montar(multas, filas, { pagina: 9, direccion }).pagina).toBe(3)
  expect(montar(multas, filas.slice(0, 10), { direccion }).paginas).toBe(1)
  expect(montar(multas, filas.slice(0, 11), { direccion }).paginas).toBe(2)
  expect(montar(multas, [], { direccion }).paginas).toBe(1)
})

test('la cabecera solo enlaza las columnas con orden y vuelve a la primera página', () => {
  const { html } = montar(multas, filas, { orden: 'caras', pagina: 2, direccion })
  const [head] = html.split('class="row')
  expect(head).toContain('href="/multas/" aria-label="Ordenar por número, de menor a mayor"')
  expect(head).toContain('href="/multas/baratas" aria-label="Importe, de mayor a menor. Cambiar orden"')
  expect(head).toContain('<span>Nota</span>')
  expect(html).toContain('href="/multas/caras/3" rel="next"')
  expect(html).toContain('href="/multas/caras" rel="prev"')
})

test('el paginador enlaza los extremos y las páginas vecinas', () => {
  const texto = (pagina: number, paginas: number) =>
    paginador(pagina, paginas, (n) => '/' + (n ?? ''))
      .replace(/<[^>]+>/g, ' ')
      .trim()
      .replace(/\s+/g, ' ')
  expect(texto(1, 1)).toBe('')
  expect(texto(1, 2)).toBe('1 2 Siguiente')
  expect(texto(5, 9)).toBe('Anterior 1 … 4 5 6 … 9 Siguiente')
  expect(texto(9, 9)).toBe('Anterior 1 … 8 9')
})

test('solo admite los órdenes de su tabla y páginas a partir de la segunda', () => {
  expect(ordenValido(tablaBrechas, 'mayor-riesgo')).toBe('mayor-riesgo')
  expect(ordenValido(tablaEmpresas, 'mayor-riesgo')).toBeUndefined()
  for (const valor of ['', 'nada', null]) expect(ordenValido(tablaBrechas, valor)).toBeUndefined()
  expect(paginaValida('2')).toBe(2)
  for (const valor of ['', '0', '1', '02', '-2', '2.5', '1e3', 'nada', '9999999', null])
    expect(paginaValida(valor)).toBeUndefined()
})

test('ninguna tabla repite un valor de orden', () => {
  for (const { columnas } of [tablaBrechas, tablaEmpresas] as Tabla<never>[]) {
    const valores = columnas.flatMap(({ orden }) => (orden ? [orden.asc.valor, orden.desc.valor] : []))
    expect(new Set(valores).size).toBe(valores.length)
    expect(valores).toContain('')
  }
})

test('las direcciones llevan la página, y las pestañas y la canónica la quitan cuando toca', () => {
  const filtros = leer('brechas', '2026', new URLSearchParams('orden=empresa&pagina=3'))!
  expect(ruta('brechas', filtros)).toBe('/brechas/2026/?orden=empresa&pagina=3')
  expect(rutaPestana('brechas', 'brechas', filtros)).toBe('/brechas/2026/?orden=empresa')
  expect(rutaPestana('empresas', 'brechas', filtros)).toBe('/empresas/2026/')
  expect(rutaCanonica('brechas', filtros)).toBe('/brechas/2026/')
  expect(rutaCanonica('brechas', { anio: '2026', pagina: 3 })).toBe('/brechas/2026/?pagina=3')
})
