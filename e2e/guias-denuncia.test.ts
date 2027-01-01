import { expect, test } from 'bun:test'
import { datos, type Dato } from '../src/data/guias'
import { guiasCa } from '../src/data/guias-ca'
import { guias } from '../src/data/guias-textos'

const guardiaCivil = 'https://guardiacivil.sede.gob.es/procedimiento/portada?idProc=132687'

for (const [idioma, textos] of Object.entries({ es: guias, ca: guiasCa })) {
  const pasos = (dato: Dato) =>
    [...textos[dato].ahora, ...textos[dato].usado.pasos].map(([, texto]) => texto).join(' ')
  const conEnlace = (url: string) => datos.filter((dato) => pasos(dato).includes(`](${url})`)).sort()

  test(`${idioma}: solo la guía de tarjeta ofrece la denuncia online de Policía y Ertzaintza`, () => {
    expect(conEnlace('https://denuncias.policia.es/OVD/')).toEqual(['tarjeta'])
    expect(conEnlace('https://www.euskadi.eus/denuncia_policial/web01-tramite/es/')).toEqual(['tarjeta'])
    expect(pasos('tarjeta')).toContain('Euskadi')
  })

  test(`${idioma}: la Guardia Civil admite cargos fraudulentos y permite entrar con Cl@ve`, () => {
    expect(conEnlace(guardiaCivil)).toEqual(['contacto', 'iban', 'tarjeta'])
    for (const dato of ['iban', 'tarjeta'] as const) {
      const trasEnlace = pasos(dato).split(guardiaCivil)[1]
      expect(trasEnlace.split('[')[0]).toContain('Cl@ve')
    }
  })

  test(`${idioma}: ante suplantaciones y amenazas indica dónde denunciar en persona`, () => {
    for (const dato of ['dni', 'salud'] as const) {
      expect(pasos(dato)).toContain('en persona')
      expect(pasos(dato)).toContain('Ertzaintza')
      expect(pasos(dato)).toContain('Mossos d’Esquadra')
    }
  })
}
