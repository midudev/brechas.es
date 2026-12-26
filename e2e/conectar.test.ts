import { beforeAll, expect, spyOn, test } from 'bun:test'
import { $, abrir, hasta } from './navegador'

beforeAll(() => abrir('/conectar/'))

test('anuncia que se ha copiado aunque el botón tenga aria-label', async () => {
  const boton = $('[data-copiar="direccion-claude"]')
  const estado = $('#estado')
  expect(estado.getAttribute('role')).toBe('status')
  expect(estado.textContent).toBe('')
  boton.click()
  await hasta(() => estado.textContent === 'Texto copiado')
  expect(boton.textContent).toBe('Texto copiado')
  expect(boton.getAttribute('aria-label')).toBe('Copiar la dirección')
  expect(await navigator.clipboard.readText()).toBe($('#direccion-claude').textContent!)
})

test('anuncia que hay que copiarlo a mano si el navegador no deja', async () => {
  const escribir = spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('Sin permiso'))
  $('[data-copiar="codex"]').click()
  await hasta(() => $('#estado').textContent === 'Cópialo a mano')
  escribir.mockRestore()
})
