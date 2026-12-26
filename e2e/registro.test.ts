import { beforeAll, expect, spyOn, test } from 'bun:test'
import type { Window } from 'happy-dom'
import { $, abrir, delServidor, escribir, hasta } from './navegador'

const fichas = (raiz: ParentNode = document) =>
  [...raiz.querySelectorAll('#resultados a.row')].map((a) => a.getAttribute('href'))

// El listado se filtra en el navegador y ha de dar lo mismo que la página del Worker.
async function comoElServidor() {
  const servidor = await delServidor(location.pathname + location.search)
  expect($('#titulo').textContent).toBe($('#titulo', servidor).textContent)
  expect($('#resumen-lista').textContent).toBe($('#resumen-lista', servidor).textContent)
  expect(document.title).toBe(servidor.title)
  expect($('#facetas').innerHTML).toBe($('#facetas', servidor).innerHTML)
  expect(fichas()).toEqual(fichas(servidor))
}

beforeAll(() => abrir('/brechas/'))

// Va la primera porque necesita que el motor no se haya cargado
test('al volver atrás tras recargar pide la lista de esa URL', async () => {
  const abrirla = spyOn(location, 'replace').mockImplementation(() => {})
  history.replaceState(null, '', '/brechas/2025/')
  history.pushState(null, '', '/brechas/')
  history.back()
  await hasta(() => abrirla.mock.calls.length)
  expect(location.pathname).toBe('/brechas/2025/')
  history.forward()
  await hasta(() => location.pathname === '/brechas/')
  expect(abrirla.mock.calls).toEqual([['/brechas/2025/']])
  abrirla.mockRestore()
})

test('la búsqueda filtra sin recargar y deja la URL', async () => {
  const todas = fichas().length
  escribir($<HTMLInputElement>('#buscar'), 'iberdrola')
  await hasta(() => location.search === '?q=iberdrola')
  expect(fichas().length).toBeGreaterThan(0)
  expect(fichas().length).toBeLessThan(todas)
  await comoElServidor()
})

test('la búsqueda encuentra las palabras en cualquier orden', async () => {
  escribir($<HTMLInputElement>('#buscar'), 'iberdrola dni')
  await hasta(() => location.search === '?q=iberdrola+dni')
  const enOrden = fichas()
  expect(enOrden.length).toBeGreaterThan(0)
  escribir($<HTMLInputElement>('#buscar'), 'dni  iberdrola')
  await hasta(() => location.search === '?q=dni++iberdrola')
  expect(fichas()).toEqual(enOrden)
  await comoElServidor()
})

test('email encuentra lo mismo que correo', async () => {
  escribir($<HTMLInputElement>('#buscar'), 'correo')
  await hasta(() => location.search === '?q=correo')
  const conCorreo = fichas()
  expect(conCorreo.length).toBeGreaterThan(0)
  escribir($<HTMLInputElement>('#buscar'), 'email')
  await hasta(() => location.search === '?q=email')
  expect(fichas()).toEqual(conCorreo)
  await comoElServidor()
})

test('los filtros llevan a su URL canónica', async () => {
  $('#borrar').click()
  await hasta(() => !location.search)
  // Los de la primera ficha, para que haya resultados.
  const anio = $('#resultados a.row time').getAttribute('datetime')!.slice(0, 4)
  const nivel = Number($('#resultados a.row .risk').className.match(/level(\d)/)![1])
  const riesgo = $<HTMLSelectElement>('#risk').options[nivel + 1].value
  $<HTMLSelectElement>('#year').value = anio
  $<HTMLSelectElement>('#risk').value = riesgo
  $('#filtros').dispatchEvent(new Event('change', { bubbles: true }))
  await hasta(() => location.pathname === `/brechas/${anio}/riesgo-${riesgo}/`)
  expect(fichas().length).toBeGreaterThan(0)
  await comoElServidor()
})

test('el filtro por tipo de dato coincide con el servidor', async () => {
  $('#limpiar').click()
  await hasta(() => location.pathname + location.search === '/brechas/')
  $<HTMLSelectElement>('#dato').value = 'dni-o-pasaporte'
  $('#filtros').dispatchEvent(new Event('change', { bubbles: true }))
  await hasta(() => location.pathname === '/brechas/dato-dni-o-pasaporte/')
  expect(fichas().length).toBeGreaterThan(0)
  await comoElServidor()

  $<HTMLSelectElement>('#dato').value = 'salud'
  $('#filtros').dispatchEvent(new Event('change', { bubbles: true }))
  await hasta(() => location.pathname === '/brechas/dato-salud/')
  expect(fichas().length).toBeGreaterThan(0)
  await comoElServidor()
})

test('al cambiar de pestaña, «Explora el registro» enlaza a las listas de esa vista', async () => {
  $('#limpiar').click()
  await hasta(() => location.pathname === '/brechas/')
  for (const vista of ['instituciones', 'empresas', 'brechas']) {
    $(`#vistas a[href="/${vista}/"]`).click()
    await hasta(() => location.pathname === `/${vista}/`)
    expect($('#facetas a').getAttribute('href')).toStartWith(`/${vista}/`)
    await comoElServidor()
  }
})

test('sin resultados propone la empresa parecida', async () => {
  $('#limpiar').click()
  await hasta(() => location.pathname + location.search === '/brechas/')
  escribir($<HTMLInputElement>('#buscar'), 'iberdola')
  const sugerencia = await hasta(() => document.querySelector('#empty .sugerencia a'))
  expect(sugerencia.getAttribute('href')).toBe('/empresa/iberdrola/')
  expect(location.pathname + location.search).toBe('/brechas/?q=iberdola')
})

test('en el móvil, al volver atrás con el cajón abierto las fichas marcan el filtro de la URL', async () => {
  const { happyDOM } = window as unknown as Window
  const { innerWidth, innerHeight } = window
  happyDOM.setViewport({ width: 390, height: 844 })
  try {
    $('#limpiar').click()
    $('#borrar').click()
    await hasta(() => location.pathname + location.search === '/brechas/')
    $('#filtrar').click()
    expect($('#filtros').classList.contains('abierto')).toBe(true)
    const fila = $('.chips[data-campo="year"]')
    const todos = $<HTMLButtonElement>('.chip[data-valor=""]', fila)
    const anio = $<HTMLButtonElement>('.chip:not([data-valor=""])', fila)
    anio.click()
    await hasta(() => location.pathname === `/brechas/${anio.dataset.valor}/`)
    expect(anio.getAttribute('aria-pressed')).toBe('true')

    history.back()
    await hasta(() => location.pathname === '/brechas/' && !$<HTMLSelectElement>('#year').value)
    expect(todos.getAttribute('aria-pressed')).toBe('true')
    expect(anio.getAttribute('aria-pressed')).toBe('false')
    await comoElServidor()

    // Y la ficha del año vuelve a filtrar.
    anio.click()
    await hasta(() => location.pathname === `/brechas/${anio.dataset.valor}/`)
  } finally {
    $('#cerrar-filtros').click()
    happyDOM.setViewport({ width: innerWidth, height: innerHeight })
  }
})
