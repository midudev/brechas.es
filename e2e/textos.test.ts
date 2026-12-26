import { expect, test } from 'bun:test'
import { cercanas } from '../src/data/cercanas'
import { resumirLista, textosListado } from '../src/data/filtros'
import { de, limites, tituloBrecha, tituloEmpresa } from '../src/data/textos'

test('los nombres llevan su artículo', () => {
  expect(de('Endesa')).toBe('de Endesa')
  expect(de('Ayuntamiento de Murcia')).toBe('del Ayuntamiento de Murcia')
  expect(de('Universidad de Cádiz')).toBe('de la Universidad de Cádiz')
  expect(de('Federació d’Entitats Excursionistes de Catalunya')).toStartWith('de la Federació ')
  expect(de('Real Madrid')).toBe('del Real Madrid')
  expect(de('Real Sociedad')).toBe('de la Real Sociedad')
  // Solo cuenta la palabra entera.
  expect(de('Servicios Financieros Carrefour')).toBe('de Servicios Financieros Carrefour')
})

test('el título lleva la entidad, el mes y lo que quepa de la ayuda', () => {
  const titulo = (nombre: string, total?: number) =>
    tituloBrecha({ nombre, fecha: '2026-12-01', resumen: 'DNI y correo' }, false, total)
  expect(titulo('DGT')).toBe('DGT: brecha de seguridad (dic. 2026), qué datos y qué hacer')
  expect(titulo('Heymondo')).toBe('Heymondo: brecha de seguridad (dic. 2026) y qué hacer')
  expect(titulo('Ayuntamiento de Murcia')).toBe(
    'Ayuntamiento de Murcia: brecha de seguridad (dic. 2026)',
  )
  // Con varios casos, el día los distingue.
  expect(titulo('Heymondo', 2)).toBe('Heymondo: brecha de seguridad (01/12/2026)')
  expect(tituloEmpresa('Ayuntamiento de Murcia').length).toBeLessThanOrEqual(limites.titulo)
})

test('las listas añaden el país al título para los buscadores, salvo en las búsquedas', () => {
  const recuento = { brechas: 2, empresas: 1, instituciones: 1 }
  const pagina = (filtros: Parameters<typeof textosListado>[1]) =>
    textosListado('brechas', filtros, ['Salud'], recuento).pagina
  expect(pagina({ sector: 'salud' })).toBe('Brechas de seguridad del sector Salud en España')
  expect(pagina({ dato: 'salud' })).toBe('Brechas de seguridad con datos de salud en España')
  expect(pagina({ anio: '2026', riesgo: 'Alto' })).toBe('Brechas de seguridad de riesgo alto en 2026')
  expect(pagina({ q: 'dni' })).toBe('Todas las brechas de seguridad con «dni»')
})

test('el resumen de una lista cuenta solo lo que se ve en ella', () => {
  const caso = (empresa: string, fecha: string, publica: 'organismo' | null = null) => ({
    empresa,
    nombre: empresa,
    fecha,
    riesgo: 'Alto' as const,
    publica,
  })
  const lista = [
    caso('A', '2026-03-01'),
    caso('B', '2026-02-01'),
    caso('A', '2026-01-02'),
    caso('B', '2026-01-01'),
    caso('Ayuntamiento', '2025-01-01', 'organismo'),
  ]
  expect(resumirLista('empresas', lista)).toBe(
    'Esta lista recoge 4 brechas: 4 de riesgo alto. La más reciente es la de A, del 1 de marzo de 2026. Las entidades con más casos son A (2) y B (2).',
  )
  expect(resumirLista('instituciones', lista)).toBe(
    'Esta lista recoge 1 brecha de riesgo alto: la del Ayuntamiento, del 1 de enero de 2025.',
  )
  expect(resumirLista('brechas', [])).toBe('')
})

test('los casos cercanos son de otras entidades, uno por cada una', () => {
  const caso = (empresa: string, fechaMs: number) => ({ empresa, fechaMs })
  const casos = [caso('a', 10), caso('b', 1), caso('b', 9), caso('c', 14), caso('d', 100)]
  expect(cercanas(casos, casos[0], 2)).toEqual([caso('b', 9), caso('c', 14)])
})
