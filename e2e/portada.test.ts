import { beforeAll, expect, spyOn, test } from 'bun:test'
import { $, abrir, escribir, hasta } from './navegador'

beforeAll(() => abrir('/'))

// Va la primera porque necesita que el motor no se haya cargado
test('al volver atrás tras recargar pide la búsqueda de esa URL', async () => {
  const abrirla = spyOn(location, 'replace').mockImplementation(() => {})
  history.replaceState(null, '', '/brechas/?q=iberdrola')
  history.pushState(null, '', '/')
  history.back()
  await hasta(() => abrirla.mock.calls.length)
  expect(location.pathname + location.search).toBe('/brechas/?q=iberdrola')
  history.forward()
  await hasta(() => location.pathname === '/')
  expect(abrirla.mock.calls).toEqual([['/brechas/?q=iberdrola']])
  abrirla.mockRestore()
})

test('el buscador abre el listado con los filtros en la URL canónica', () => {
  const ir = spyOn(location, 'assign').mockImplementation(() => {})
  const anio = $<HTMLSelectElement>('#year').options[1].value
  $<HTMLInputElement>('#buscar').value = '  Iberdrola '
  $<HTMLSelectElement>('#year').value = anio
  $<HTMLSelectElement>('#risk').value = 'alto'
  $<HTMLSelectElement>('#dato').value = 'tarjeta'
  $<HTMLFormElement>('#buscador').requestSubmit()
  expect(ir).toHaveBeenCalledWith(`/brechas/${anio}/riesgo-alto/dato-tarjeta/?q=Iberdrola`)
  $<HTMLSelectElement>('#dato').value = ''
  ir.mockRestore()
})

const filas = () =>
  [...document.querySelectorAll('#resultados a.row')].map((a) => a.getAttribute('href'))

test('al escribir filtra la lista y cambia la URL; al borrar o volver repone la portada', async () => {
  const buscar = $<HTMLInputElement>('#buscar')
  const ultimas = filas()
  const vistas = $('#vistas').textContent
  const titulo = document.title
  const comoAlPrincipio = () => {
    expect(filas()).toEqual(ultimas)
    expect($('#vistas').textContent).toBe(vistas)
    expect(document.title).toBe(titulo)
    expect($('.todas').hidden).toBe(false)
  }
  buscar.value = ''
  $<HTMLSelectElement>('#year').value = ''
  $<HTMLSelectElement>('#risk').value = ''

  escribir(buscar, 'iberdrola')
  await hasta(() => location.pathname + location.search === '/brechas/?q=iberdrola')
  expect(filas().length).toBeGreaterThan(0)
  expect(filas().every((href) => href!.includes('iberdrola'))).toBe(true)
  expect($('.todas').hidden).toBe(true)

  $('#borrar').click()
  await hasta(() => location.pathname + location.search === '/')
  comoAlPrincipio()

  escribir(buscar, 'iberdrola')
  await hasta(() => location.search === '?q=iberdrola')
  history.back()
  await hasta(() => location.pathname === '/' && !buscar.value)
  comoAlPrincipio()
})

test('«Cómo se producen» avisa de que una notificación puede indicar varias vías', () => {
  const grafica = [...document.querySelectorAll('.contexto .grafica')].find(
    (figura) => $('h3', figura).textContent === 'Cómo se producen',
  )!
  // Debajo de las barras, para que queden a la altura de las de «Gravedad para las personas».
  expect($('.barras + .aclaracion', grafica).textContent).toContain(
    'Una misma notificación puede indicar varias vías',
  )
})
