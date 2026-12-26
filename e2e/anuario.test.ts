import { beforeAll, expect, test } from 'bun:test'
import { join } from 'node:path'
import { anuario } from '../src/data/anuario'
import { huellaAnual } from '../src/data/huella-anual'
import { $, abrir, assets, delServidor } from './navegador'

beforeAll(() => abrir('/2026/#cap-2'))

test('agrupa por fecha de aviso y distingue entidades, datos y plazos conocidos', () => {
  const ficha = {
    empresa: 'a',
    publica: null,
    sector: 'Salud',
    riesgo: 'Alto' as const,
    fecha: '2026-01-03',
    revision: '2026-01-04',
    aviso: '2026-01-03',
    incidente: '2025-12-30',
    deteccion: '2026-01-01',
    revisar: null,
    origen: null,
    expuestos: ['dni' as const],
  }
  const a = anuario([
    { ...ficha, fecha: '2025-12-31', aviso: '2025-12-31', deteccion: null },
    {
      ...ficha,
      fecha: '2026-12-31',
      aviso: '2026-12-31',
      revision: '2027-01-10',
      incidente: null,
      deteccion: '2026-12-31',
      revisar: '2027-01-15',
      expuestos: ['contacto', 'dni'],
    },
    ficha,
    {
      ...ficha,
      empresa: 'b',
      publica: 'organismo',
      riesgo: 'Medio',
      incidente: null,
      deteccion: null,
      expuestos: [],
    },
    { ...ficha, fecha: '2027-01-01', aviso: '2027-01-01' },
  ])
  expect(a.total).toBe(3)
  expect(a.entidades).toBe(2)
  expect(a.instituciones).toBe(1)
  expect(a.reiteradas).toBe(1)
  expect(a.ultimoAviso).toBe('2026-12-31')
  expect(a.pendientes).toBe(1)
  expect(a.meses.map((mes) => mes.length)).toEqual([2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1])
  expect(a.categorias[0]).toEqual({ dato: 'dni', cantidad: 2 })
  expect(a.incidente).toEqual({ casos: 1, mediana: 4 })
  expect(a.deteccion).toEqual({ casos: 2, mediana: 1 })
  expect(anuario([]).deteccion).toEqual({ casos: 0, mediana: null })
  expect(huellaAnual(a.fichas).trazos.map((trazo) => trazo.nivel)).toEqual([1, 2, 1])
})

test('permite abrir y compartir un capítulo y saltar entre idiomas', () => {
  expect($('#escenas > section:not([hidden])').id).toBe('cap-2')
  expect($('h1').closest('[hidden]')).toBeNull()
  $('.skip').click()
  expect(document.activeElement).toBe($('#cap-2'))
  expect(location.hash).toBe('#cap-2')
  expect($<HTMLAnchorElement>('#idioma').href).toEndWith('/ca/2026/#cap-2')
  $('[data-dialogo="compartir"]').click()
  expect($<HTMLInputElement>('#url-anual').value).toEndWith('/2026/#cap-2')
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'End' }))
  expect($('#compartir').hasAttribute('open')).toBe(true)
  $('#compartir .cerrar-anual').click()
  expect($('#actual').textContent).toBe('2')
})

test('los controles cambian de mes, resaltan el riesgo y comparan los dos plazos', () => {
  $('.progreso a[href="#cap-2"]').click()
  $('#reproducir').click()
  expect($('#reproducir').getAttribute('aria-pressed')).toBe('true')
  const enero = $('[data-mes="0"]')
  enero.click()
  expect($('#reproducir').getAttribute('aria-pressed')).toBe('false')
  expect($('#mes-total').textContent).toBe(enero.dataset.total!)
  expect($('#avisos-mes ul:not([hidden])').dataset.fichas).toBe('0')
  $('#siguiente').click()
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }))
  expect($('.progreso [aria-current]').getAttribute('href')).toBe('#cap-4')
  const nivel = $('[data-nivel="0"]')
  nivel.click()
  expect(document.querySelectorAll('use.atenuado')).toHaveLength(3)
  nivel.click()
  expect(document.querySelector('use.atenuado')).toBeNull()
  $('.indice-anual').click()
  $('#indice a[href="#cap-7"]').click()
  expect($('#indice').hasAttribute('open')).toBe(false)
  expect(document.activeElement).toBe($('#cap-7'))
  expect($('[data-tiempo="0"]').hidden).toBe(false)
  $('[data-plazo="1"]').click()
  expect($('[data-tiempo="0"]').hidden).toBe(true)
  expect($('[data-tiempo="1"]').hidden).toBe(false)
  $('#siguiente').click()
  expect($('#siguiente').getAttribute('aria-label')).toBe('Volver a empezar')
  $('#siguiente').click()
  expect($('#actual').textContent).toBe('1')
  expect($<HTMLButtonElement>('#anterior').disabled).toBe(true)
})

test('sin JavaScript siguen los ocho capítulos y hay un trazo por ficha en ambos idiomas', async () => {
  for (const base of ['/', '/ca/']) {
    const doc = await delServidor(base + '2026/')
    expect(doc.querySelectorAll('#escenas > section:not([hidden])')).toHaveLength(8)
    expect(doc.querySelectorAll('[data-tiempo]:not([hidden])')).toHaveLength(2)
    expect($('#mandos', doc).hidden).toBe(true)
    const enlaces = [...doc.querySelectorAll('[data-fichas] a')].map((a) => a.getAttribute('href'))
    expect(new Set(enlaces).size).toBe(enlaces.length)
    const meses = [...doc.querySelectorAll<HTMLElement>('[data-mes]')]
    expect(meses).toHaveLength(12)
    expect(meses.reduce((total, b) => total + Number(b.dataset.total), 0)).toBe(enlaces.length)
    expect(enlaces.length).toBeGreaterThan(0)
    expect(doc.querySelectorAll('.relato defs g path')).toHaveLength(enlaces.length)
    expect($('#cap-8 a[download]', doc).getAttribute('href')).toBe(base + '2026/resumen.png')
  }
})

test('cada sector conserva su icono al abrir el desglose, en los dos idiomas', async () => {
  for (const base of ['/', '/ca/']) {
    const doc = await delServidor(base + '2026/')
    const sectores = [...doc.querySelectorAll('#todos-sectores a')]
    const iconos = sectores.map((a) =>
      $('.nombre-sector svg[aria-hidden="true"] path', a).getAttribute('d'),
    )
    expect(new Set(iconos).size).toBe(sectores.length)
    const destacados = [...doc.querySelectorAll('.ranking a')]
    expect(destacados).toHaveLength(5)
    destacados.forEach((a, i) => {
      expect(a.getAttribute('href')).toBe(sectores[i].getAttribute('href'))
      expect($('.nombre-sector svg path', a).getAttribute('d')).toBe(iconos[i])
    })
  }
})

test('el gráfico de riesgo agrupa los trazos por nivel y la portada conserva el color de cada aviso', () => {
  const trazos = document.querySelectorAll('.relato defs g path')
  const grupos = document.querySelectorAll('#cap-4 use[data-riesgo]')
  expect(grupos).toHaveLength(4)
  grupos.forEach((grupo, i) => {
    const boton = $('[data-nivel="' + i + '"]')
    const cantidad = Number($('strong', boton).textContent)
    const color = $('circle', boton).getAttribute('fill')
    const id = grupo.getAttribute('href')
    expect(grupo.getAttribute('stroke')).toBe(color)
    expect(document.querySelectorAll(id + ' path')).toHaveLength(cantidad)
    expect([...trazos].filter((p) => p.getAttribute('color') === color)).toHaveLength(cantidad)
    expect($('#cap-1 use[href="' + id + '"]').getAttribute('stroke')).toBe('currentColor')
  })
})

test('«Saltar al contenido» cambia de color con el texto de cada capítulo', async () => {
  // happy-dom no descarga el CSS: se añade el de la compilación.
  for (const hoja of document.querySelectorAll('link[rel="stylesheet"]')) {
    const estilo = document.createElement('style')
    estilo.textContent = await Bun.file(join(assets, hoja.getAttribute('href')!)).text()
    document.head.append(estilo)
  }
  const color = (selector: string) => getComputedStyle($(selector)).color
  const colores = new Set<string>()
  for (let n = 1; n <= 8; n++) {
    document.body.dataset.escena = 'cap-' + n
    expect(color('.skip')).toBe(color('#contenido'))
    colores.add(color('.skip'))
  }
  expect([...colores].sort()).toEqual(['#25194a', '#fff8f1'])
})
