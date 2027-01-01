// @vitest-environment happy-dom
import { beforeAll, expect, spyOn, test } from 'bun:test'
import type { Window } from 'happy-dom'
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

test('el pie enlaza a Filtraciones EC junto a la bandera de Ecuador', () => {
  const enlace = $('footer .hermanos a[href="https://filtraciones.ec/"]')
  expect(enlace.textContent).toContain('Filtraciones EC')
  expect(enlace.closest('li')?.querySelector('svg.bandera path')).toBeTruthy()
})

test('el pie enlaza a Esclusas junto a la bandera de Panamá', () => {
  const enlace = $('footer .hermanos a[href="https://esclusas.org/"]')
  expect(enlace.textContent).toContain('Esclusas')
  expect(enlace.closest('li')?.querySelector('svg.bandera path')).toBeTruthy()
})

test('el pie enlaza a fugadedados.pt junto a la bandera de Portugal', () => {
  const enlace = $('footer .hermanos a[href="https://fugadedados.pt/"]')
  expect(enlace.textContent).toContain('fugadedados.pt')
  expect(enlace.closest('li')?.querySelector('svg.bandera path')).toBeTruthy()
})

test('el pie enlaza a BrechasRD junto a la bandera de República Dominicana', () => {
  const enlace = $('footer .hermanos a[href="https://brechasrd.com/"]')
  expect(enlace.textContent).toContain('BrechasRD')
  expect(enlace.closest('li')?.querySelector('svg.bandera path')).toBeTruthy()
})

test('el pie enlaza a Brecce junto a la bandera de Italia', () => {
  const enlace = $('footer .hermanos a[href="https://brecce.org/"]')
  expect(enlace.textContent).toContain('Brecce')
  expect(enlace.closest('li')?.querySelector('svg.bandera path')).toBeTruthy()
})

test('el pie enlaza a Brechas Chile junto a la bandera de Chile', () => {
  const enlace = $('footer .hermanos a[href="https://brechascl.com/"]')
  expect(enlace.textContent).toContain('Brechas Chile')
  expect(enlace.closest('li')?.querySelector('svg.bandera path')).toBeTruthy()
})

test('el pie enlaza a Datenrisse junto a la bandera de Alemania', () => {
  const enlace = $('footer .hermanos a[href="https://datenrisse.de/"]')
  expect(enlace.textContent).toContain('Datenrisse')
  expect(enlace.closest('li')?.querySelector('svg.bandera path')).toBeTruthy()
})

test('el pie enlaza a Brechas Perú junto a la bandera de Perú', () => {
  const enlace = $('footer .hermanos a[href="https://www.brechas.lat/"]')
  expect(enlace.textContent).toContain('Brechas Perú')
  expect(enlace.closest('li')?.querySelector('svg.bandera path')).toBeTruthy()
})
test('el pie enlaza a Brechas Bolivia junto a la bandera de Bolivia', () => {
  const enlace = $('footer .hermanos a[href="https://brechasbo.com/"]')
  expect(enlace.textContent).toContain('Brechas Bolivia')
  expect(enlace.closest('li')?.querySelector('svg.bandera path')).toBeTruthy()
})

test('el cajón móvil aísla el foco y aplica los filtros de portada al confirmar', () => {
  const { happyDOM } = window as unknown as Window
  const { innerWidth: width, innerHeight: height } = window
  const ir = spyOn(location, 'assign').mockImplementation(() => {})
  const tecla = (key: string, shiftKey = false) =>
    document.activeElement!.dispatchEvent(
      new KeyboardEvent('keydown', { key, shiftKey, bubbles: true, cancelable: true }),
    )
  try {
    happyDOM.setViewport({ width: 390, height: 844 })
    $('#filtrar').click()
    expect($('#buscar').closest('[inert]')).toBeTruthy()
    tecla('Tab', true)
    expect(document.activeElement).toBe($('#listo-filtros'))
    tecla('Tab')
    tecla('/')
    expect(document.activeElement).toBe($('#cerrar-filtros'))
    $('.chips[data-campo="risk"] [data-valor="alto"]').click()
    tecla('Escape')
    expect($('#buscar').closest('[inert]')).toBeNull()
    expect(document.activeElement).toBe($('#filtrar'))
    expect($<HTMLSelectElement>('#risk').value).toBe('')
    $('#filtrar').click()
    const anio = $('.chips[data-campo="year"] .chip:not([data-valor=""])')
    anio.click()
    $('.chips[data-campo="risk"] [data-valor="alto"]').click()
    expect(ir).not.toHaveBeenCalled()
    $('#listo-filtros').click()
    expect(ir.mock.calls).toEqual([['/brechas/' + anio.dataset.valor + '/riesgo-alto/']])
  } finally {
    happyDOM.setViewport({ width, height })
    ir.mockRestore()
  }
})
