import { expect, test } from 'bun:test'
import { correccionAnunciada, type Cambio } from '../src/data/cambios'

const anterior: Cambio = ['2026-10-01', 'Se añade el comunicado oficial.']
const ultimo: Cambio = ['2026-12-10', 'Se confirma que no hubo datos bancarios.']

test('anuncia la corrección cuando la última nota es del día de la revisión', () => {
  expect(correccionAnunciada({ revision: '2026-12-10', cambios: [anterior, ultimo] })).toEqual(ultimo)
})

test('no anuncia nada si la ficha se revisó después de la última nota', () => {
  expect(correccionAnunciada({ revision: '2026-12-15', cambios: [anterior, ultimo] })).toBeNull()
})

test('no anuncia nada si la ficha no tiene cambios', () => {
  expect(correccionAnunciada({ revision: '2026-12-15', cambios: [] })).toBeNull()
})
