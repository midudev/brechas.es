import { afterAll, beforeAll, expect, test } from 'bun:test'
import { $, abrir, escribir, hasta } from './navegador'

// La muestra cabe en una página: el navegador recibe un registro inventado de 250 empresas.
const total = 250
const numero = (i: number) => String(i).padStart(3, '0')
const registro = {
  e: Array.from({ length: total }, (_, i) => [
    'e' + numero(i),
    'Empresa ' + numero(i),
    null,
    0,
    null,
    null,
    'Salud',
  ]),
  b: Array.from({ length: total }, (_, i) => [i, '2026-01-01', i % 4, 'DNI', 'dni', 0, '']),
}
const original = globalThis.fetch
const filas = () =>
  [...document.querySelectorAll('#resultados a.row')].map((a) => a.getAttribute('href'))
const pulsar = async (selector: string, url: string) => {
  $(selector).click()
  await hasta(() => location.pathname + location.search === url)
}

beforeAll(async () => {
  globalThis.fetch = ((entrada: RequestInfo | URL, opciones?: RequestInit) =>
    String(entrada).includes('/datos/registro.json')
      ? Promise.resolve(Response.json(registro))
      : original(entrada, opciones)) as typeof fetch
  await abrir('/empresas/')
  escribir($<HTMLInputElement>('#buscar'), 'empresa')
  await hasta(() => location.search === '?q=empresa')
})
afterAll(() => {
  globalThis.fetch = original
})

test('reparte la lista en páginas de 100', async () => {
  expect(filas().length).toBe(100)
  expect($('#total').textContent).toBe('250 brechas en 250 empresas. Página 1 de 3')
  await pulsar('.paginador [rel="next"]', '/empresas/?q=empresa&pagina=2')
  expect(filas()[0]).toBe('/empresa/e100/')
  expect($('.paginador [aria-current]').textContent).toBe('2')
  expect(document.title).toContain('página 2')
  await hasta(() => document.activeElement?.id === 'titulo')
  await pulsar('.paginador [rel="next"]', '/empresas/?q=empresa&pagina=3')
  expect(filas().length).toBe(50)
  expect(document.querySelector('.paginador [rel="next"]')).toBeNull()
})

test('ordenar, filtrar o cambiar de pestaña vuelve a la primera página', async () => {
  await pulsar('#resultados .orden', '/empresas/?q=empresa&orden=nombre-desc')
  expect(filas()[0]).toBe('/empresa/e249/')
  await pulsar('.paginador [rel="next"]', '/empresas/?q=empresa&orden=nombre-desc&pagina=2')
  expect(filas()[0]).toBe('/empresa/e149/')
  const riesgo = $<HTMLSelectElement>('#risk')
  riesgo.value = 'alto'
  riesgo.dispatchEvent(new Event('change', { bubbles: true }))
  await hasta(() => location.pathname === '/empresas/riesgo-alto/')
  expect(location.search).toBe('?q=empresa&orden=nombre-desc')
  await pulsar('#vistas a', '/brechas/riesgo-alto/?q=empresa')
})

test('al volver atrás se recuperan la página y el orden', async () => {
  history.back()
  await hasta(() => location.pathname === '/empresas/riesgo-alto/')
  history.back()
  await hasta(() => location.search === '?q=empresa&orden=nombre-desc&pagina=2')
  await hasta(() => filas()[0] === '/empresa/e149/')
  expect($<HTMLInputElement>('input[name="orden"]').value).toBe('nombre-desc')
})

test('al ordenar, el foco sigue en la columna pulsada', async () => {
  const columna = () => document.querySelectorAll<HTMLAnchorElement>('#resultados .orden')[1]
  const pulsada = columna()
  pulsada.focus()
  pulsada.click()
  await hasta(() => location.search === '?q=empresa&orden=mas-brechas')
  await hasta(() => document.activeElement === columna())
  expect(columna()).not.toBe(pulsada)
  expect(columna().getAttribute('aria-label')).toBe('Brechas, de más a menos. Cambiar orden')
})
