import { beforeAll, expect, test } from 'bun:test'
import { enCa, sinIdioma } from '../src/data/idioma'
import { fecha, avisoDel } from '../src/data/registro'
import { aEntitat, de } from '../src/data/textos'
import { categoriasDato, claveDeCategoria } from '../src/data/categorias'
import { leer, ruta } from '../src/data/filtros'
import { $, abrir, delServidor, escribir, hasta } from './navegador'

const cambioIdioma = () => {
  const { pathname, search } = $<HTMLAnchorElement>('#idioma')
  return pathname + search
}
const pedir = (ruta: string, headers?: Record<string, string>) =>
  Bun.fetch(process.env.E2E_URL + ruta, { headers, redirect: 'manual' })

beforeAll(() => abrir('/ca/bretxes/'))

test('cambiar de idioma respeta filtros, identificadores, consulta y ancla', () => {
  const es = ruta('brechas', {
    anio: '2026',
    riesgo: 'Muy alto',
    sector: 'salud',
    dato: 'cuenta-bancaria',
    reiteradas: true,
    q: 'a & b',
  })
  expect(enCa(es)).toBe(
    '/ca/bretxes/2026/risc-molt-alt/sector-salut/dada-compte-bancari/reiterades/?q=a+%26+b',
  )
  expect(sinIdioma('/ca/bretxes/dada-compte-bancari/')).toBe('/brechas/dato-cuenta-bancaria/')
  for (const categoria of categoriasDato) {
    const clave = claveDeCategoria(categoria)
    const es = ruta('brechas', { dato: clave })
    const ca = enCa(es)
    expect(ca).toBe('/ca/bretxes/dada-' + claveDeCategoria(categoria, true) + '/')
    expect(sinIdioma(ca)).toBe(es)
    expect(leer(sinIdioma(ca).replace(/^\/brechas\//, ''), new URLSearchParams())?.dato).toBe(clave)
  }
  for (const original of [
    es,
    '/',
    '/empresa/salud/',
    '/guias/salud/#preguntar',
    '/empresa/instituciones/#preguntar',
    '/brecha/empresa-2026-02-01/',
    '/empresas/sector-seguros/',
    '/instituciones/sector-educacion/',
  ])
    expect(sinIdioma(enCa(original))).toBe(original)
  expect(enCa('/guias/contrasena/')).toBe('/ca/guies/contrasenya/')
  expect(enCa('/empresa/salud/')).toBe('/ca/empresa/salud/')
  expect(de('Iberia', true)).toBe('d’Iberia')
  expect(de('Universitat de València', true)).toBe('de la Universitat de València')
  expect(aEntitat('Consell de Mallorca')).toBe('al Consell de Mallorca')
  expect(aEntitat('Agència Tributària')).toBe('a l’Agència Tributària')
  expect(fecha('2026-04-01', true, true)).toBe('1 abr. 2026')
  expect(avisoDel('2026-04-11', true)).toBe('Avís de l’')
  expect(avisoDel('2026-04-21', true)).toBe('Avís del ')
})

test('filtrar en el navegador da las mismas fichas en catalán que en el servidor', async () => {
  expect(document.documentElement.lang).toBe('ca')
  expect(cambioIdioma()).toBe('/brechas/')
  const campo = $<HTMLInputElement>('#buscar')
  escribir(campo, 'telèfon')
  await hasta(() => location.search === '?q=tel%C3%A8fon')
  const conAcento = await delServidor('/ca/bretxes/?q=tel%C3%A8fon')
  const enlaces = (base: ParentNode) =>
    [...base.querySelectorAll('#resultados .row')].map((a) => a.getAttribute('href'))
  const resultados = enlaces(document)
  expect(resultados.length).toBeGreaterThan(0)
  expect(resultados.every((h) => h?.startsWith('/ca/bretxa/'))).toBe(true)
  expect(resultados).toEqual(enlaces(conAcento))
  expect(resultados).toEqual(enlaces(await delServidor('/ca/bretxes/?q=telefon')))
  expect(cambioIdioma()).toBe('/brechas/?q=tel%C3%A8fon')
  expect(document.title).toBe(conAcento.title)
  expect(document.querySelector('link[hreflang]')).toBeNull()
  escribir(campo, '')
  await hasta(() => !location.search)
  expect(document.querySelectorAll('link[hreflang]')).toHaveLength(3)
  const riesgo = $<HTMLSelectElement>('#risk')
  riesgo.value = 'alto'
  riesgo.dispatchEvent(new Event('change', { bubbles: true }))
  await hasta(() => location.pathname === '/ca/bretxes/risc-alt/')
  expect(cambioIdioma()).toBe('/brechas/riesgo-alto/')
  expect(enlaces(document)).toEqual(enlaces(await delServidor(location.pathname)))
  expect($('#resultados').textContent).not.toContain('Riesgo')
  const dato = $<HTMLSelectElement>('#dato')
  expect($('#dato option[value="dni-o-pasaporte"]').textContent).toContain('DNI o passaport')
  dato.value = 'dni-o-pasaporte'
  dato.dispatchEvent(new Event('change', { bubbles: true }))
  await hasta(() => location.pathname === '/ca/bretxes/risc-alt/dada-dni-o-passaport/')
  expect(cambioIdioma()).toBe('/brechas/riesgo-alto/dato-dni-o-pasaporte/')
  expect(enlaces(document)).toEqual(enlaces(await delServidor(location.pathname)))
})

test('el formulario sin JS, las respuestas parciales y el 404 respetan el idioma', async () => {
  const redireccion = await pedir('/ca/bretxes/?riesgo=muy-alto&sector=salud')
  expect(redireccion.status).toBe(301)
  expect(new URL(redireccion.headers.get('location')!, process.env.E2E_URL).pathname).toBe(
    '/ca/bretxes/risc-molt-alt/sector-salut/',
  )
  const parcial = await pedir('/ca/bretxes/?q=dni', { 'X-Parcial': '1' })
  expect(parcial.headers.get('cache-control')).toContain('no-store')
  const texto = await parcial.text()
  expect(texto).toContain('/ca/bretxa/')
  expect(texto).not.toContain('<script')
  expect(texto).not.toContain('href="/brecha/')
  const ausente = await pedir('/ca/inexistent/')
  expect(ausente.status).toBe(404)
  expect(await ausente.text()).toContain('Pàgina no trobada')
})

test('no se intercambian idiomas en caché ni se duplica el registro', async () => {
  const [es, ca] = await Promise.all([pedir('/brechas/'), pedir('/ca/bretxes/')])
  expect(es.headers.get('etag')).toBeTruthy()
  expect(ca.headers.get('etag')).not.toBe(es.headers.get('etag'))
  const deNuevo = await pedir('/ca/bretxes/', { 'If-None-Match': es.headers.get('etag')! })
  expect(deNuevo.status).toBe(200)
  expect(await deNuevo.text()).toContain('<html lang="ca"')
  await es.body?.cancel()
  await ca.body?.cancel()
  const indice = async (ruta: string) =>
    (await (await pedir(ruta)).json()) as {
      b: Array<[number, string, number, string, string, number, string]>
    }
  const indices = await Promise.all([indice('/datos/registro.json'), indice('/ca/datos/registro.json')])
  const identidad = ({ b }: (typeof indices)[number]) =>
    b.map(([entidad, fecha, riesgo, , , revisar, datos]) => [entidad, fecha, riesgo, revisar, datos])
  expect(identidad(indices[1])).toEqual(identidad(indices[0]))
  expect(indices[1].b.some((fila, i) => fila[3] !== indices[0].b[i][3])).toBe(true)
})

test('los mensajes y las fuentes de las guías se traducen sin cambiar los destinos', async () => {
  const [es, ca] = await Promise.all([delServidor('/guias/tarjeta/'), delServidor('/ca/guies/targeta/')])
  const fuentes = (doc: Document) =>
    [...doc.querySelectorAll('article a[target="_blank"]')].map((a) => a.getAttribute('href'))
  expect(fuentes(ca).length).toBeGreaterThan(0)
  expect(fuentes(ca)).toEqual(fuentes(es))
  expect(ca.body.textContent).toContain('targeta')
  expect(ca.body.textContent).not.toContain('tarjeta')
})
