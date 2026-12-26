import { expect, test } from 'bun:test'
import { contiene, normalizar, palabras } from '../src/data/busqueda'

test('ignora la puntuación alrededor de cada palabra', () => {
  expect(palabras('DNI, teléfono')).toEqual(['dni', 'telefono'])
  expect(palabras('dni,teléfono;correo')).toEqual(['dni', 'telefono', 'correo'])
  expect(palabras('BBVA - DNI , correo')).toEqual(['bbva', 'dni', 'correo'])
  expect(palabras('(dni)')).toEqual(['dni'])
  expect(palabras('"Banco Santander"')).toEqual(['banco', 'santander'])
})

test('conserva la puntuación de dentro y las búsquedas que solo tienen símbolos', () => {
  expect(palabras('Red.es c&a')).toEqual(['red.es', 'c&a'])
  expect(palabras('%')).toEqual(['%'])
  expect(palabras(',')).toEqual([','])
})

test('encuentra un nombre con apóstrofo tipográfico escrito con el del teclado', () => {
  expect(contiene(palabras("that's english"))(normalizar('That’s English!'))).toBe(true)
  expect(contiene(palabras('that’s english!'))(normalizar('That’s English!'))).toBe(true)
})

test('encuentra lo mismo con sinónimos, en singular, en plural y en catalán', () => {
  const encuentra = (texto: string, q: string) => contiene(palabras(q))(normalizar(texto))
  for (const q of ['email', 'e-mail', 'correos', 'correo electrónico', 'correus electrònics'])
    expect(encuentra('Nombre, correo y teléfono', q)).toBe(true)
  expect(encuentra('Nombre, correo y teléfono', 'teléfonos emails')).toBe(true)
  expect(encuentra('Nombre y parte de la tarjeta', 'tarjetas de crédito')).toBe(true)
  expect(encuentra('Contrasenyes xifrades', 'contrasenya')).toBe(true)
  expect(encuentra('Tres hospitales', 'hospital')).toBe(true)
  expect(encuentra('Hospital Clínic', 'hospitales')).toBe(true)
  expect(encuentra('Ayuntamiento de Reus', 'ajuntament de reus')).toBe(true)
  expect(encuentra('Universitat de València', 'universidad de valencia')).toBe(true)
})

test('el singular tiene que ser una palabra entera', () => {
  expect(contiene(palabras('Sanitas'))('datos sanitarios')).toBe(false)
  expect(contiene(palabras('email'))('nombre y dni')).toBe(false)
})

test('las sugerencias admiten transposiciones y respetan el margen de cambios', async () => {
  const { parecidos } = await import('../src/data/parecidos')
  const empresas = [
    { id: 'ejemplo', nombre: 'Ejemplo' },
    { id: 'flor', nombre: 'Flor' },
  ]
  expect(parecidos('ejemlpo', empresas)).toEqual([empresas[0]])
  expect(parecidos('ejemp', empresas)).toEqual([])
  expect(parecidos('flro', empresas)).toEqual([empresas[1]])
  expect(parecidos('flxx', empresas)).toEqual([])
  expect(parecidos('ejxmplx', empresas)).toEqual([empresas[0]])
  expect(parecidos('eje mplo', empresas)).toEqual([empresas[0]])
})
