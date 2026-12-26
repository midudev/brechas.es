import { beforeAll, expect, spyOn, test } from 'bun:test'
import { deMes } from '../src/data/aepd-formato'
import { $, abrir, escribir, hasta } from './navegador'

beforeAll(() => abrir('/ca/'))

test('la portada envía directamente los filtros en catalán sin traducir el texto libre', () => {
  const ir = spyOn(location, 'assign').mockImplementation(() => {})
  const riesgo = $<HTMLSelectElement>('#risk')
  const sector = $<HTMLSelectElement>('#sector')
  const dato = $<HTMLSelectElement>('#dato')
  const repetir = $<HTMLInputElement>('#repite')
  const buscar = $<HTMLInputElement>('#buscar')
  try {
    buscar.value = '  DNI i telèfon '
    riesgo.value = 'muy-alto'
    sector.value = 'administracion'
    dato.value = 'cuenta-bancaria'
    repetir.checked = true
    $<HTMLFormElement>('#buscador').requestSubmit()
    expect(ir).toHaveBeenCalledWith(
      '/ca/bretxes/risc-molt-alt/sector-administracio/dada-compte-bancari/reiterades/?q=DNI%20i%20tel%C3%A8fon',
    )
  } finally {
    buscar.value = riesgo.value = sector.value = dato.value = ''
    repetir.checked = false
    ir.mockRestore()
  }
})

test('borrar una búsqueda recupera la portada, sus resultados y la alternativa en castellano', async () => {
  const selector = $<HTMLAnchorElement>('#idioma')
  const inicio = $('#resultados').textContent
  const titulo = document.title
  escribir($('#buscar'), 'iberdrola')
  await hasta(() => location.search === '?q=iberdrola')
  expect(selector.pathname + selector.search).toBe('/brechas/?q=iberdrola')
  expect($<HTMLAnchorElement>('#resultados a.row').pathname).toStartWith('/ca/bretxa/iberdrola-')
  $('#borrar').click()
  await hasta(() => location.pathname === '/ca/')
  expect(selector.pathname + selector.search).toBe('/')
  expect(document.title).toBe(titulo)
  expect($('#resultados').textContent).toBe(inicio)
})

test('la fecha del informe conserva la preposición y el apóstrofo', () => {
  expect(deMes('abril')).toBe('d’abril')
  expect(deMes('agost')).toBe('d’agost')
  expect(deMes('octubre del 2026')).toBe('d’octubre del 2026')
  expect(deMes('novembre')).toBe('de novembre')
  expect($('.contexto .fuente a').textContent).toMatch(/del mes (de |d’)[a-z]/)
})
