import { beforeAll, expect, test } from 'bun:test'
import { $, abrir, escribir, hasta } from './navegador'

beforeAll(() => abrir('/mis-empresas/'))

test('añade una empresa y la guarda solo en el navegador', async () => {
  escribir($<HTMLInputElement>('#empresa'), 'iberdrola')
  const anadir = await hasta(() =>
    document.querySelector<HTMLElement>('#resultados [data-anadir="iberdrola"]'),
  )
  // Pedir los logos sueltos revelaría al servidor qué empresas busca o ha marcado cada persona.
  expect(document.querySelectorAll('#resultados img')).toHaveLength(0)
  anadir.click()
  expect(localStorage.getItem('mis-empresas')).toBe('["iberdrola"]')
  expect($('#estado').textContent).toMatch(/^Iberdrola está en tu lista\. \+\d+ datos\.$/)
  expect($('#lista').hidden).toBe(false)
  expect($('#casos a').getAttribute('href')).toStartWith('/brecha/iberdrola-')
  expect(document.querySelectorAll('#lista img')).toHaveLength(0)
  const logo = $('#marcadas .logo-mia').style.backgroundImage
  expect(logo).toContain('/logos/todos.avif')
  expect(logo).not.toContain('iberdrola')
})

test('junta los datos expuestos en todas sus brechas', async () => {
  const anadir = async (id: string) => {
    escribir($<HTMLInputElement>('#empresa'), id)
    const boton = await hasta(() =>
      document.querySelector<HTMLElement>(`#resultados [data-anadir="${id}"]`),
    )
    boton.click()
  }
  const antes = Number($('#cuantos').textContent)
  expect($('#de-donde').textContent).toBe('datos tuyos en 1 empresa')
  await anadir('redsys')
  expect($('#de-donde').textContent).toBe('datos tuyos al juntar 2 empresas')
  expect(Number($('#cuantos').textContent)).toBe(antes + 1)
  expect($('#circulando .nuevo').textContent).toContain('TarjetaRedsys')
  $('[data-quitar="redsys"]').click()
})

test('sin datos conocidos no muestra un cero', async () => {
  $('[data-quitar="iberdrola"]').click()
  escribir($<HTMLInputElement>('#empresa'), 'nuek')
  const nuek = await hasta(() => document.querySelector<HTMLElement>('#resultados [data-anadir="nuek"]'))
  nuek.click()
  expect($('#cuantos').textContent).toBe('?')
  $('[data-quitar="nuek"]').click()
  escribir($<HTMLInputElement>('#empresa'), 'iberdrola')
  $('#resultados [data-anadir="iberdrola"]').click()
})

test('encuentra una entidad en catalán y sin escribir su nombre entero', () => {
  for (const texto of ['ayuntamiento ejido', 'ajuntament ejido']) {
    escribir($<HTMLInputElement>('#empresa'), texto)
    expect($('#resultados button').textContent).toBe('Ayuntamiento de El Ejido')
    expect($('#estado').textContent).toBe('')
  }
})

test('encuentra un nombre con apóstrofo tipográfico escrito con el del teclado', () => {
  for (const texto of ["that's", "That's English!", 'that’s  english']) {
    escribir($<HTMLInputElement>('#empresa'), texto)
    expect($('#resultados button').textContent).toBe('That’s English!')
    expect($('#estado').textContent).toBe('')
  }
  $('#resultados button').click()
  escribir($<HTMLInputElement>('#empresa'), "that's english")
  expect($('#estado').textContent).toBe('That’s English! ya está en tu lista.')
  expect(document.querySelectorAll('#resultados button')).toHaveLength(0)
  $('[data-quitar="thatsenglish"]').click()
})

test('avisa de que ya está en la lista aunque se escriba de otra forma', () => {
  escribir($<HTMLInputElement>('#empresa'), 'ajuntament ejido')
  const boton = $('#resultados button')
  const id = boton.dataset.anadir
  boton.click()
  for (const texto of ['Ayuntamiento de El Ejido', 'ayuntamiento ejido', 'ajuntament ejido']) {
    escribir($<HTMLInputElement>('#empresa'), texto)
    expect($('#estado').textContent).toBe('Ayuntamiento de El Ejido ya está en tu lista.')
    expect(document.querySelectorAll('#resultados button')).toHaveLength(0)
  }
  $(`[data-quitar="${id}"]`).click()
})

test('quitarla vacía la lista', () => {
  $('[data-quitar="iberdrola"]').click()
  expect(localStorage.getItem('mis-empresas')).toBeNull()
  expect($('#lista').hidden).toBe(true)
})
