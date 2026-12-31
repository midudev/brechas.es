import { expect, test } from 'bun:test'
import { guias } from '../src/data/guias-textos'

const policiaOnline = 'denuncias.policia.es/OVD'
const guardiaCivilOnline = 'guardiacivil.sede.gob.es'
const ertzaintzaOnline = 'euskadi.eus/denuncia_policial/web01-tramite/es/'
const texto = (dato: string) => JSON.stringify(guias[dato as keyof typeof guias])

test('la Policía Nacional admite denuncia online en IBAN, tarjeta y contacto', () => {
  const conEnlace = Object.keys(guias).filter((dato) => texto(dato).includes(policiaOnline))
  expect(conEnlace).toEqual(['iban', 'tarjeta', 'contacto'])
})

test('la Guardia Civil y la Ertzaintza admiten denuncia online en IBAN, tarjeta y contacto', () => {
  for (const dato of ['iban', 'tarjeta', 'contacto']) {
    expect(texto(dato)).toContain(guardiaCivilOnline)
    expect(texto(dato)).toContain(ertzaintzaOnline)
  }
})

test('las guías de DNI y salud mandan a denunciar en persona', () => {
  expect(texto('dni')).toContain('no se puede denunciar por internet')
  expect(texto('salud')).toContain('no se pueden denunciar por internet')
})
