import { beforeAll, expect, test } from 'bun:test'
import type { Window } from 'happy-dom'
import { $, abrir, delServidor, escribir, hasta } from './navegador'

const fichas = (raiz: ParentNode = document) =>
  [...raiz.querySelectorAll('#resultados a.row')].map((a) => a.getAttribute('href'))

// El listado se filtra en el navegador y ha de dar lo mismo que la página del Worker.
async function comoElServidor() {
  const servidor = await delServidor(location.pathname + location.search)
  expect($('#titulo').textContent).toBe($('#titulo', servidor).textContent)
  expect(fichas()).toEqual(fichas(servidor))
}

beforeAll(() => abrir('/brechas/'))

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

test('cada orden de las dos listas da lo mismo que el servidor', async () => {
  $('#limpiar').click()
  await hasta(() => location.pathname === '/brechas/')
  for (const vista of ['brechas', 'empresas']) {
    if (vista === 'empresas') {
      $('#vistas a[href^="/empresas/"]').click()
      await hasta(() => location.pathname === '/empresas/')
      expect(location.search).toBe('')
    }
    const porDefecto = fichas()
    const vistos = new Set<string>()
    const columnas = document.querySelectorAll('#resultados .orden').length
    expect(columnas).toBe(3)
    for (let i = 0; i < columnas; i++)
      // La segunda pulsación invierte el sentido.
      for (let vez = 0; vez < 2; vez++) {
        const enlace = document.querySelectorAll<HTMLAnchorElement>('#resultados .orden')[i]
        const destino = new URL(enlace.href)
        enlace.click()
        await hasta(() => location.search === destino.search)
        await hasta(() => document.querySelectorAll('#resultados .orden')[i].matches('.activo'))
        expect(fichas().toSorted()).toEqual(porDefecto.toSorted())
        vistos.add(location.search)
        await comoElServidor()
      }
    expect(vistos.size).toBe(6)
  }
  $('#vistas a[href^="/brechas/"]').click()
  await hasta(() => location.pathname === '/brechas/' && !location.search)
})

test('sin resultados propone la empresa parecida', async () => {
  $('#limpiar').click()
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
