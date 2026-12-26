// Comprueba el registro y, si se indica una URL, el sitio publicado.
import { strict as assert } from 'node:assert'
import { accessSync } from 'node:fs'
import { comprobarTraducciones, traducirRegistro } from './traducciones.mjs'
import { leerRegistro } from './registro.mjs'
import { ultimasAltas } from '../src/data/altas.ts'
import { categoriasDato, claveDeCategoria, expone } from '../src/data/categorias.ts'
import { cruzables } from '../src/data/cruce.ts'
import { detallar } from '../src/data/detalle.ts'
import { enlaceWeb } from '../src/data/enlace-web.ts'
import { claveSector, contar as contarEntidades, esInstitucion, ruta } from '../src/data/filtros.ts'
import { datos, datosConGuia, leerDatos } from '../src/data/guias.ts'
import { enCa, idioma, sectoresCa, sinIdioma } from '../src/data/idioma.ts'
import { medios } from '../src/data/medios.ts'
import { parecidos } from '../src/data/parecidos.ts'
import { diasHastaAviso } from '../src/data/plazos.ts'
import {
  asuntoCa,
  asuntoSupresionCa,
  asuntoSupresion,
  correo,
  solicitud,
  supresion,
} from '../src/data/pregunta.ts'
import { avisoDel, graves, original, riesgos, slug } from '../src/data/registro.ts'
import {
  conMarca,
  descripcionBrecha,
  descripcionEmpresa,
  limites,
  tituloBrecha,
  tituloEmpresa,
} from '../src/data/textos.ts'

const registro = leerRegistro()
console.log(comprobarTraducciones(registro) + ' textos del registro con traducción al catalán')
const { brechas, empresas, historial, fuentes, origenes, sanciones, certificaciones } = registro
const anios = [...new Set(brechas.map((b) => b.fecha.slice(0, 4)))]
const letrasDe = new Map(brechas.map((b) => [slug(b), detallar(b.datos, leerDatos(b.expuestos))]))

for (const { id, sector, publica, participacion_publica } of empresas) {
  // Va sin escapar en las direcciones y en los atributos del buscador.
  assert.match(id, /^[a-z0-9]+(-[a-z0-9]+)*$/, 'Identificador de empresa')
  accessSync('public' + original(id))
  assert(historial.has(id), 'Empresa sin brechas: ' + id)
  assert(sectoresCa.has(sector), 'Traduce el sector en src/data/idioma.ts: ' + sector)
  assert(sector !== 'Administración' || publica, 'Falta la etiqueta del sector público en ' + id)
  assert(!publica || !participacion_publica, 'Etiquetas públicas incompatibles en ' + id)
}
const etiquetadas = new Set(
  empresas
    .filter((e) => e.ibex35 || e.gran_empresa || e.publica || e.participacion_publica)
    .map((e) => e.id),
)
const documentadas = new Set(fuentes.map(slug))
for (const caso of brechas) assert(documentadas.has(slug(caso)), 'Faltan fuentes en ' + slug(caso))
// El correo que una entidad envía a sus clientes no tiene enlace: las copias web muestran al destinatario.
const sinEnlace = 'Correo enviado a clientes'
for (const { url, titulo } of fuentes) {
  if (url) enlaceWeb(url)
  else assert.equal(titulo, sinEnlace, 'Solo puede faltar el enlace en ' + sinEnlace)
}

// Las fuentes de src/fonts solo tienen estos caracteres: los demás saldrían con otra letra.
const sinLetra = /[^\n -~\u00a0¡ª«·º»¿À-ÏÑ-Üß-ïñ-öø-üŒœ–—‘’“”…€]/u
for (const fila of [
  ...empresas,
  ...brechas,
  ...fuentes,
  ...origenes,
  ...certificaciones,
  ...sanciones,
  [...registro.traducciones.values()],
])
  for (const texto of Object.values(fila)) {
    const letra = typeof texto === 'string' && texto.match(sinLetra)?.[0]
    assert(!letra, `Falta «${letra}» en las fuentes de src/fonts: ${String(texto).slice(0, 80)}`)
  }

// Lo que la entidad excluye o asegura solo el atacante no se cuenta como expuesto.
assert.equal(detallar('Nombre y correo. La tienda excluye teléfonos y pedidos.', ['contacto']), 'ne')
assert.equal(detallar('Sin confirmar. El atacante dice tener nombres.', []), '')

// Datos expuestos, plazos y origen de cada brecha.
const porOrigen = new Set(origenes.map((o) => o.id))
for (const b of brechas) {
  const letras = letrasDe.get(slug(b))
  for (const letra of letras)
    assert(
      cruzables.some((c) => c.letra === letra),
      'Falta «' + letra + '» en cruce.ts',
    )
  const aviso = b.aviso ?? b.fecha
  for (const dia of [b.incidente, b.deteccion, aviso])
    assert(!dia || new Date(dia).toISOString().startsWith(dia), `Fecha ${dia} en ${slug(b)}`)
  assert(!b.incidente || !b.deteccion || b.incidente <= b.deteccion, 'Detección anterior en ' + slug(b))
  const { incidente, deteccion } = diasHastaAviso({ ...b, aviso })
  assert(incidente === null || incidente >= 0, 'Incidente posterior al aviso en ' + slug(b))
  assert(deteccion === null || deteccion >= 0, 'Detección posterior al aviso en ' + slug(b))
  assert(!b.origen || porOrigen.has(b.origen), 'Origen desconocido en ' + slug(b))
  assert(!b.origen || !b.proveedor_anonimo, 'El proveedor se conoce en ' + slug(b))
}
for (const id of porOrigen)
  assert(
    brechas.some((b) => b.origen === id),
    'Origen sin brechas: ' + id,
  )
for (const s of sanciones) {
  if (s.url) enlaceWeb(s.url)
  assert(s.tipo !== 'multa' || s.importe || s.pagado, 'Multa sin importe en ' + slug(s))
  assert(!s.importe || !s.pagado || s.pagado <= s.importe, 'Pagó más que la multa en ' + slug(s))
}
for (const c of certificaciones) {
  enlaceWeb(c.url)
  const caso = brechas.find((b) => slug(b) === slug(c))
  // Si solo consta el mes, el certificado tiene que estar en vigor el mes entero.
  const [inicio, fin] =
    c.momento.length === 7 ? [c.momento + '-01', c.momento + '-31'] : [c.momento, c.momento]
  assert(c.desde <= inicio, 'Certificado posterior al incidente en ' + slug(c))
  assert(!c.hasta || c.hasta >= fin, 'Certificado caducado antes del incidente en ' + slug(c))
  assert(c.momento <= c.fecha, 'Incidente posterior al aviso en el certificado de ' + slug(c))
  assert(
    !caso.incidente || c.momento === caso.incidente,
    'Otro día del incidente en el certificado de ' + slug(c),
  )
}
// Algunos programas de correo cortan los enlaces más largos.
for (const b of brechas) {
  const { privacidad } = empresas.find((e) => e.id === b.empresa)
  if (!privacidad) continue
  assert.match(privacidad, /^[\w.+-]+@[\w-]+(\.[\w-]+)+$/, 'Correo de ' + b.empresa)
  for (const { length } of [
    correo(privacidad, solicitud(b.nombre, b.aviso ?? b.fecha)),
    correo(privacidad, solicitud(b.nombre, b.aviso ?? b.fecha, true), asuntoCa),
    correo(privacidad, supresion(b.nombre, b.aviso ?? b.fecha, true), asuntoSupresionCa),
    correo(privacidad, supresion(b.nombre, b.aviso ?? b.fecha), asuntoSupresion),
  ])
    assert(length <= 2000, `Correo de ${length} caracteres en ${slug(b)}`)
}
assert.equal(parecidos('iberdola', empresas)[0].id, 'iberdrola')
assert.deepEqual(parecidos('xyzw', empresas), [])

for (const { id, url } of medios) {
  accessSync(`public/medios/${id}.svg`)
  enlaceWeb(url)
}

// Sin recortes en Google ni textos repetidos entre páginas.
const titles = new Set()
const descriptions = new Set()
function verificarTextos(title, description, path) {
  assert(title && !titles.has(title), 'Título ausente o duplicado en ' + path)
  assert(description && !descriptions.has(description), 'Descripción ausente o duplicada en ' + path)
  assert(title.length <= limites.titulo, `Título de ${title.length} caracteres en ${path}`)
  assert(
    description.length <= limites.descripcion,
    `Descripción de ${description.length} caracteres en ${path}`,
  )
  titles.add(title)
  descriptions.add(description)
}
for (const ca of [false, true]) {
  const local = ca ? traducirRegistro(registro) : registro
  titles.clear()
  descriptions.clear()
  for (const b of local.brechas)
    verificarTextos(
      conMarca(tituloBrecha(b, ca, local.historial.get(b.empresa).length)),
      descripcionBrecha(b, ca),
      (ca ? '/ca/bretxa/' : '/brecha/') + slug(b) + '/',
    )
  for (const { id, nombre } of empresas)
    verificarTextos(
      conMarca(tituloEmpresa(nombre, ca)),
      descripcionEmpresa(nombre, local.historial.get(id), undefined, ca),
      (ca ? '/ca' : '') + '/empresa/' + id + '/',
    )
}
console.log(brechas.length + ' brechas de ' + empresas.length + ' empresas')
// Avisa sin fallar: una revisión atrasada no debe impedir publicar.
const hoy = new Date().toISOString().slice(0, 10)
for (const caso of brechas.filter((b) => b.revisar).sort((a, b) => a.revisar.localeCompare(b.revisar)))
  console.log(
    (caso.revisar <= hoy ? '⚠ Toca revisar ' : 'Por confirmar: ') + slug(caso) + ' · ' + caso.revisar,
  )

// Las que destaca la portada: por riesgo y, dentro de cada nivel, las más recientes primero.
const desde = new Date(Date.now() - graves.dias * 864e5).toISOString().slice(0, 10)
const destacadas = graves.riesgos
  .flatMap((riesgo) => brechas.filter((b) => b.riesgo === riesgo && b.fecha >= desde))
  .slice(0, graves.cantidad)

const host = process.argv[2]
if (host) {
  const site = 'https://brechas.es'
  const pedir = (path) => fetch(new URL(path, host), { redirect: 'manual' })
  const contar = (html, patron) => html.match(patron)?.length ?? 0
  const publicas = new Map(empresas.map((e) => [e.id, e.publica]))
  const contarListas = (casos) =>
    contarEntidades(casos.map((b) => ({ empresa: b.empresa, publica: publicas.get(b.empresa) })))
  const sectorDe = new Map(empresas.map((e) => [e.id, claveSector(e.sector)]))
  // Cada filtro tiene su lista de brechas y su lista de empresas.
  const filtradas = [
    [{}, brechas],
    ...anios.map((anio) => [{ anio }, brechas.filter((b) => b.fecha.startsWith(anio))]),
    ...riesgos
      .map((riesgo) => [{ riesgo }, brechas.filter((b) => b.riesgo === riesgo)])
      .filter(([, casos]) => casos.length),
    ...[...Map.groupBy(brechas, (b) => sectorDe.get(b.empresa))].map(([sector, casos]) => [
      { sector },
      casos,
    ]),
    ...categoriasDato
      .map((categoria) => [
        { dato: claveDeCategoria(categoria) },
        brechas.filter((b) => expone(letrasDe.get(slug(b)), categoria)),
      ])
      .filter(([, casos]) => casos.length),
    [{ reiteradas: true }, brechas.filter((b) => historial.get(b.empresa).length > 1)],
  ]
  const listas = new Map([
    ['/', 10],
    ...filtradas.flatMap(([filtros, casos]) => [
      [ruta('brechas', filtros), casos.length],
      ...['empresas', 'instituciones']
        .map((vista) => [ruta(vista, filtros), contarListas(casos)[vista]])
        .filter(([, total]) => total),
    ]),
    ...empresas.map(({ id }) => [`/empresa/${id}/`, historial.get(id).length]),
  ])
  const castellano = [
    ...listas.keys(),
    ...brechas.map((b) => `/brecha/${slug(b)}/`),
    '/2026/',
    '/manifiesto/',
    '/criterios/',
    '/aviso-legal/',
    '/conectar/',
    '/estadisticas/',
    '/cve/',
    '/avisar/',
    '/guias/',
    ...datos.map((dato) => datosConGuia[dato].ruta),
    '/mis-empresas/',
    '/plazos/',
    '/proveedores/',
    '/sanciones/',
  ]
  const paginas = [...castellano, ...castellano.map(enCa)]
  const seguridad = [
    'Content-Security-Policy',
    'Strict-Transport-Security',
    'Referrer-Policy',
    'X-Content-Type-Options',
    'X-Frame-Options',
    'Permissions-Policy',
  ]
  // Compara la política de las páginas sin los hashes, el nonce ni el Turnstile del formulario.
  const proteccion = (res) =>
    seguridad.map((nombre) =>
      res.headers
        .get(nombre)
        ?.replace(
          / '(?:nonce|sha256)-[^']+'|(?:; frame-src)? https:\/\/challenges\.cloudflare\.com/g,
          '',
        ),
    )
  const criterios = await pedir('/criterios/')
  const referencia = proteccion(criterios)
  await criterios.body.cancel()
  assert(referencia.every(Boolean), 'Faltan cabeceras de seguridad')

  titles.clear()
  descriptions.clear()
  const robots = await pedir('/robots.txt')
  assert((await robots.text()).includes('Sitemap: ' + site + '/sitemap.xml'))
  // El nonce de Cloudflare ha de cambiar incluso cuando el HTML está en caché.
  const nonce = async (path = '/avisar/') => {
    const res = await pedir(path)
    const valor = res.headers.get(seguridad[0]).match(/'nonce-([^']+)'/)?.[1]
    await res.body.cancel()
    assert(valor)
    return valor
  }
  assert.notEqual(await nonce(), await nonce())
  assert.notEqual(await nonce('/ca/avisar/'), await nonce('/ca/avisar/'))
  // Solo el formulario permite el script antibots.
  const portada = await pedir('/')
  assert(!/nonce-|challenges/.test(portada.headers.get(seguridad[0])))
  await portada.body.cancel()
  // Los lectores de RSS no vuelven a descargar lo que no ha cambiado.
  const canal = await pedir('/rss.xml')
  await canal.body.cancel()
  const repetido = await fetch(new URL('/rss.xml', host), {
    headers: { 'If-None-Match': canal.headers.get('etag') },
  })
  assert.equal(repetido.status, 304)
  // Solo en escritorio se prepara la página siguiente.
  for (const [movil, reglas] of [
    ['?0', '"/precarga.json"'],
    ['?1', null],
  ]) {
    const res = await fetch(new URL('/', host), { headers: { 'Sec-CH-UA-Mobile': movil } })
    await res.body.cancel()
    const recibidas = res.headers.get('speculation-rules')
    assert(recibidas === reglas || (!reglas && !recibidas?.includes('precarga')), 'Precarga ' + movil)
  }
  const precarga = await pedir('/precarga.json')
  assert.equal(precarga.headers.get('content-type'), 'application/speculationrules+json')
  const [{ where }] = (await precarga.json()).prerender
  const excluida = (path) =>
    where.and[1].not.href_matches.some((regla) => new URLPattern(regla, site).test(site + path))
  for (const path of ['/', '/brechas/', `/brecha/${slug(brechas[0])}/`])
    assert(!excluida(path), 'Las reglas de precarga excluyen ' + path)
  assert(excluida('/avisar/'))
  assert(excluida('/mis-empresas/'))
  assert(excluida(enCa('/mis-empresas/')))
  assert(excluida(enCa('/avisar/')))
  assert(!excluida(enCa('/brechas/')))
  const sitemap = await pedir('/sitemap.xml')
  assert.equal(sitemap.status, 200)
  const urls = [...(await sitemap.text()).matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => url)
  assert.deepEqual(urls.sort(), paginas.map((path) => site + path).sort())
  const rss = await pedir('/rss.xml')
  assert.equal(rss.status, 200)
  assert.match(rss.headers.get('content-type') ?? '', /application\/rss\+xml/)
  const rssText = await rss.text()
  assert(rssText.includes('<rss'), '/rss.xml should contain <rss')
  assert(rssText.includes('application/rss+xml'), '/rss.xml should declare atom:link type')
  const nuevas = ultimasAltas(brechas)
  assert.deepEqual(
    [...rssText.matchAll(/<guid isPermaLink="true">(.*?)<\/guid>/g)].map(([, url]) => url),
    nuevas.map((b) => `${site}/brecha/${slug(b)}/`),
    'RSS items',
  )
  const rssItems = nuevas.length
  assert.equal(contar(rssText, /<category>/g), rssItems * 2, 'RSS categories')
  assert.equal(contar(rssText, /Aviso del \d/g), rssItems, 'RSS breach dates')
  assert.equal(
    contar(rssText, /Alcance por confirmar/g),
    nuevas.filter((b) => b.revisar).length,
    'RSS pending scope',
  )
  const rssCa = await pedir('/ca/rss.xml')
  assert.match(rssCa.headers.get('content-type') ?? '', /application\/rss\+xml/)
  const textoCa = await rssCa.text()
  assert(textoCa.includes('<language>ca-ES</language>'))
  assert.deepEqual(
    [...textoCa.matchAll(/<guid isPermaLink="true">(.*?)<\/guid>/g)].map(([, url]) => url),
    nuevas.map((b) => site + enCa('/brecha/' + slug(b) + '/')),
    'RSS en catalán',
  )
  const image = await pedir('/registro.png')
  assert.equal(image.headers.get('content-type'), 'image/png')
  await image.body.cancel()
  for (const base of ['/', '/ca/']) {
    const manifest = await pedir(base + 'site.webmanifest')
    assert.equal(manifest.status, 200)
    const { icons, screenshots, shortcuts, start_url, lang } = await manifest.json()
    assert.equal(start_url, base)
    assert.equal(lang, base === '/' ? 'es-ES' : 'ca-ES')
    for (const path of ['/favicon.ico', ...[...icons, ...screenshots].map((imagen) => imagen.src)]) {
      const icono = await pedir(path)
      assert.equal(icono.status, 200, path)
      assert.match(icono.headers.get('content-type'), /^image\//, path)
      await icono.body.cancel()
    }
    for (const { url } of shortcuts) assert(paginas.includes(url), 'Acceso directo a ' + url)
  }
  const sw = await pedir('/sw.js')
  assert.equal(sw.status, 200)
  assert.match(sw.headers.get('content-type'), /javascript/)
  await sw.body.cancel()
  const sinConexion = await pedir('/sin-conexion/')
  assert.equal(sinConexion.status, 200)
  assert((await sinConexion.text()).includes('name="robots" content="noindex"'))

  async function verificarPagina(url) {
    const { ca, t, lang, enlace } = idioma({ pathname: url })
    const path = sinIdioma(url)
    assert.equal(enlace(path), url)
    const res = await pedir(url)
    assert.equal(res.status, 200, url)
    const html = await res.text()
    assert.deepEqual(proteccion(res), referencia, 'Cabeceras de seguridad en ' + path)
    if (path === '/mis-empresas/' || path === '/avisar/')
      assert.equal(res.headers.get('cross-origin-opener-policy'), 'same-origin', path)
    for (const [, etiqueta, codigo] of html.matchAll(/<(script|style)>([\s\S]*?)<\/\1>/g)) {
      // El script antibots que añade Cloudflare se bloquea a propósito.
      if (codigo.includes('/cdn-cgi/')) continue
      const hash = Buffer.from(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(codigo)))
      assert(
        res.headers.get(seguridad[0]).includes(hash.toString('base64')),
        `Bloqueado el ${etiqueta} de ${path}`,
      )
    }
    assert(html.includes(`<html lang="${lang}"`), url)
    for (const [codigo, destino] of [
      ['es', path],
      ['ca', enCa(path)],
      ['x-default', path],
    ])
      assert(html.includes(`rel="alternate" hreflang="${codigo}" href="${site + destino}"`), url)
    assert(html.includes(`id="idioma" href="${ca ? path : enCa(path)}"`), url)
    if (ca) {
      // Las descargas de la AEPD comparten URL. Todo enlace de navegación se queda en catalán.
      for (const [etiqueta, destino] of html.matchAll(
        /<(?:a|form)\b[^>]*?\s(?:href|action)="(\/[^"]*)"/g,
      ))
        if (!etiqueta.includes('id="idioma"'))
          assert(
            /^\/(ca\/|datos\/brechas-aepd\.(csv|json)$)/.test(destino),
            `${url} enlaza a ${destino}`,
          )
    }
    assert.equal(contar(html, /<h1\b/g), 1, path)
    assert(html.includes(`rel="canonical" href="${site + url}"`), path)
    assert(html.includes('rel="alternate" type="application/rss+xml"'), 'RSS discovery link in ' + path)
    assert(html.includes(`<a href="${enlace('/rss.xml')}"`), 'RSS footer link in ' + url)
    assert(html.includes(`property="og:url" content="${site + url}"`), path)
    const imagen = url === '/' ? '/registro.png' : '/og' + url.slice(0, -1) + '.png'
    assert(html.includes(`property="og:image" content="${site + imagen}"`), path)
    assert(html.includes(`name="twitter:image" content="${site + imagen}"`), path)
    for (const tag of ['og:image:alt', 'twitter:title', 'twitter:description', 'twitter:image:alt'])
      assert(html.includes(`"${tag}" content="`), path)
    const preview = await pedir(imagen)
    assert.equal(preview.status, 200, imagen)
    assert.equal(preview.headers.get('content-type'), 'image/png', imagen)
    const bytes = Buffer.from(await preview.arrayBuffer())
    assert.equal(bytes.readUInt32BE(16), 1200, imagen)
    assert.equal(bytes.readUInt32BE(20), 630, imagen)
    if (path === '/2026/') {
      const casos = brechas.filter((b) => b.fecha.startsWith('2026-'))
      assert.equal(contar(html, /data-mes="/g), 12, url)
      for (const caso of casos) {
        const ficha = enlace('/brecha/' + slug(caso) + '/')
        assert(html.includes(`href="${ficha}"`), `${url} no enlaza a ${ficha}`)
      }
      const lamina = await pedir(url + 'resumen.png')
      assert.equal(lamina.status, 200, url)
      assert.equal(lamina.headers.get('content-type'), 'image/png', url)
      const png = Buffer.from(await lamina.arrayBuffer())
      assert.equal(png.readUInt32BE(16), 1080, url)
      assert.equal(png.readUInt32BE(20), 1920, url)
    }
    assert(!html.includes('noindex'), path)
    // Una entidad de HTML, como &amp;, cuenta como un solo carácter.
    const leer = (patron) => html.match(patron)?.[1].replace(/&#?\w+;/g, '&')
    verificarTextos(leer(/<title>(.+?)<\/title>/), leer(/name="description" content="([^"]+)"/), path)
    const json = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1]
    assert(json, path)
    const graph = JSON.parse(json)['@graph']
    const page = graph.find(
      (item) =>
        item.url === site + url && ['WebPage', 'CollectionPage', 'Article'].includes(item['@type']),
    )
    assert(page, url)
    assert.equal(page.inLanguage, lang + '-ES', url)
    if (/^\/guias\/./.test(path)) {
      assert.equal(page['@type'], 'Article', path)
      assert(page.citation.length && page.dateModified, 'Fuentes y fecha en ' + path)
    }
    // Los filtros son un formulario: sin estos enlaces, los buscadores no llegan a sus listas.
    if (path === '/' || /^\/(brechas|empresas|instituciones)\//.test(path)) {
      const vista = path.split('/')[1] || 'brechas'
      for (const [filtros] of filtradas) {
        const lista = ruta(vista, filtros)
        if (lista !== ruta(vista) && listas.has(lista))
          assert(html.includes(`<a href="${enlace(lista)}">`), `Enlace a ${lista} en ${path}`)
      }
    }
    if (path !== '/') {
      const trail = graph.find((item) => item['@type'] === 'BreadcrumbList')
      assert.equal(trail.itemListElement.at(-1).item, site + url)
    }
    if (path.startsWith('/brecha/')) {
      assert.equal(page['@type'], 'Article')
      assert.equal(page.image, site + imagen)
      assert.match(page.dateModified, /^\d{4}-\d{2}-\d{2}$/)
      assert(html.includes(t('<h2>Qué pasó</h2>', '<h2>Què va passar</h2>')), url)
      assert(html.includes(t('<h2>Fuentes</h2>', '<h2>Fonts</h2>')), url)
      const propias = fuentes.filter((fuente) => path === `/brecha/${slug(fuente)}/`)
      const enlaces = propias.filter((fuente) => fuente.url).map((fuente) => fuente.url)
      assert.deepEqual(page.citation ?? [], enlaces, 'Fuentes citadas en ' + path)
      assert.equal(
        html.includes(`<li>${ca ? registro.traducciones.get(sinEnlace) : sinEnlace}</li>`),
        propias.length > enlaces.length,
        path,
      )
      const certificados = certificaciones.filter((c) => path === `/brecha/${slug(c)}/`)
      assert.equal(
        html.split(`href="${enlace('/criterios/#certificados')}"`).length - 1,
        certificados.length,
        path,
      )
      const { fecha, revision, titulo } = brechas.find((b) => path === `/brecha/${slug(b)}/`)
      assert.equal(page.headline, ca ? registro.traducciones.get(titulo) : titulo, url)
      assert(
        html.includes(`${avisoDel(fecha, ca)}<time datetime="${fecha}"`),
        'Fecha del aviso en ' + path,
      )
      assert(html.includes(`<time datetime="${revision}"`), 'Fecha de revisión en ' + path)
    }
    if (listas.has(path)) {
      const enlaces = /^\/(empresas|instituciones)\//.test(path)
        ? ca
          ? /href="\/ca\/empresa\//g
          : /href="\/empresa\//g
        : ca
          ? /href="\/ca\/bretxa\//g
          : /href="\/brecha\//g
      const [cabecera, lista] = path === '/' ? html.split('id="registro"') : ['', html]
      assert.equal(contar(lista, enlaces), listas.get(path), path)
      if (path === '/')
        assert.deepEqual(
          [...cabecera.matchAll(/href="\/(?:ca\/bretxa|brecha)\/([^/]+)\/"/g)].map(([, caso]) => caso),
          destacadas.map(slug),
          'Brechas destacadas en la portada',
        )
      assert.equal(page.mainEntity.itemListElement.length, listas.get(path), path)
    }
    const etiquetas = contar(html, /class="etiquetas"/g)
    const conEtiquetas = (b) => etiquetadas.has(b.empresa) || b.revisar
    const [, tipo, empresa] = path.match(/^\/(brecha|empresa)\/([a-z0-9]+)/) ?? []
    if (tipo)
      assert(
        html.includes(`href="${enlace(ruta('brechas', { sector: sectorDe.get(empresa) }))}"`),
        'Enlace al sector en ' + path,
      )
    if (tipo === 'brecha') {
      const caso = brechas.find((b) => path === `/brecha/${slug(b)}/`)
      assert.equal(etiquetas, Number(!!conEtiquetas(caso)), path)
      assert.equal(contar(html, /class="etiqueta pendiente"/g), Number(!!caso.revisar), path)
      for (const dato of leerDatos(caso.expuestos))
        assert(html.includes(`href="${enlace(datosConGuia[dato].ruta)}"`), 'Guía en ' + path)
    } else if (tipo === 'empresa') {
      // La empresa lleva las suyas en la cabecera y cada caso abierto, la de alcance por confirmar.
      const abiertos = historial.get(empresa).filter((b) => b.revisar).length
      assert.equal(etiquetas, Number(etiquetadas.has(empresa)) + abiertos, path)
    } else if (path === '/empresas/' || path === '/instituciones/')
      assert.equal(
        etiquetas,
        empresas.filter(
          (e) => etiquetadas.has(e.id) && esInstitucion(e) === (path === '/instituciones/'),
        ).length,
        path,
      )
    else if (path === '/brechas/') assert.equal(etiquetas, brechas.filter(conEtiquetas).length, path)
    if (path === '/estadisticas/') assert(page.mainEntity.license, path)
    // Cada fila enlaza su ficha una sola vez.
    const filas = {
      '/sanciones/': sanciones.length,
      '/proveedores/': brechas.filter((b) => b.origen || b.proveedor_anonimo).length,
    }[path]
    if (filas)
      assert.equal(contar(html, ca ? /href="\/ca\/bretxa\//g : /href="\/brecha\//g), filas, path)
    if (path === '/manifiesto/') assert.equal(contar(html.split(/<main|<footer/)[1], /<li\b/g), 8)
  }

  for (const grupo of [castellano, castellano.map(enCa)]) {
    titles.clear()
    descriptions.clear()
    for (let i = 0; i < grupo.length; i += 4)
      await Promise.all(grupo.slice(i, i + 4).map(verificarPagina))
  }

  // Con el mismo riesgo van primero las más recientes, como en el resto de listas.
  const porRiesgo = await (await pedir(ruta('brechas', { orden: 'mayor-riesgo' }))).text()
  assert.deepEqual(
    [...porRiesgo.matchAll(/href="\/brecha\/([^/]+)\/"/g)].map(([, caso]) => caso),
    riesgos.flatMap((riesgo) => brechas.filter((b) => b.riesgo === riesgo)).map(slug),
    'Orden por riesgo',
  )

  // Cada combinación de filtros tiene una sola URL.
  const combinada = ruta('brechas', { anio: '2026', riesgo: 'Alto', q: 'dni' })
  for (const [origen, destino] of [
    ['/brechas/?anio=2026&riesgo=alto&q=dni', combinada],
    ['/brechas/riesgo-alto/2026/?q=dni', combinada],
    ['/empresas/?anio=&riesgo=&reiteradas=1&q=', ruta('empresas', { reiteradas: true })],
    ['/brechas/?anio=&riesgo=&sector=salud&q=', ruta('brechas', { sector: 'salud' })],
    [
      '/brechas/?anio=&riesgo=&sector=&dato=cuenta-bancaria&q=',
      ruta('brechas', { dato: 'cuenta-bancaria' }),
    ],
    ['/ca/bretxes/?dato=cuenta-bancaria', enCa(ruta('brechas', { dato: 'cuenta-bancaria' }))],
  ]) {
    const res = await pedir(origen)
    assert.equal(res.status, 301, origen)
    assert.equal(new URL(res.headers.get('location'), host).href, new URL(destino, host).href)
  }
  const busqueda = await (await pedir(combinada)).text()
  assert(busqueda.includes('noindex') && contar(busqueda, /href="\/brecha\//g) > 0)
  // Una búsqueda sin resultados propone nombres parecidos y cómo avisar.
  for (const path of ['/brechas/?q=iberdola', '/empresas/?q=iberdola']) {
    const [, vacia] = (await (await pedir(path)).text()).split('id="empty"')
    assert(vacia.includes('href="/empresa/iberdrola/"') && vacia.includes('href="/avisar/"'), path)
  }
  // Sin la barra final, la redirección es permanente.
  for (const path of [
    '/2026/',
    '/ca/2026/',
    '/cve/',
    '/guias/dni/',
    '/brechas/2026/',
    `/brecha/${slug(brechas[0])}/`,
    `/empresa/${empresas[0].id}/`,
  ]) {
    const res = await pedir(path.slice(0, -1))
    assert.equal(res.status, 301, path)
    assert.equal(new URL(res.headers.get('location'), host).pathname, path)
  }
  for (const path of [
    '/brechas/sector-nada/',
    '/brechas/dato-nada/',
    '/brechas/nada/',
    '/brecha/nada-2026-01-01/',
    '/empresa/nada/',
  ])
    assert.equal((await pedir(path)).status, 404, path)

  // Servidor MCP: la búsqueda se compara con el registro.
  // En local, una IP distinta cada vez: repetir la comprobación no gasta las búsquedas del día.
  const ip = /\/\/(localhost|127\.)/.test(host) && {
    'CF-Connecting-IP': '2001:db8:' + crypto.randomUUID().slice(9, 18).replace('-', ':') + '::1',
  }
  const mcp = (cuerpo, headers) =>
    fetch(new URL('/mcp', host), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...ip, ...headers },
      body: JSON.stringify(cuerpo),
    })
  const llamar = async (method, params) =>
    (await (await mcp({ jsonrpc: '2.0', id: 1, method, params })).json()).result
  const buscar = (argumentos) => llamar('tools/call', { name: 'search_breaches', arguments: argumentos })

  const { tools } = await llamar('tools/list')
  assert.deepEqual(
    tools.map((tool) => tool.name),
    ['search_breaches'],
  )
  assert.deepEqual(
    tools[0].inputSchema.properties.dataType.enum,
    categoriasDato.map((categoria) => categoria.mcp),
  )
  const [ultima] = brechas
  const { structuredContent: ficha } = await buscar({
    company: ultima.nombre.toUpperCase(),
    dateFrom: ultima.fecha,
    dateTo: ultima.fecha,
  })
  const [aviso] = ficha.notices
  assert.equal(aviso.url, `${site}/brecha/${slug(ultima)}/`)
  assert.equal(aviso.whatHappened, ultima.hechos)
  assert.equal(aviso.scopePending, !!ultima.revisar)
  assert.deepEqual(
    aviso.sources.map((fuente) => fuente.url),
    fuentes.filter((fuente) => slug(fuente) === slug(ultima)).map((fuente) => fuente.url || null),
  )
  const altas = brechas.filter((b) => b.riesgo === 'Alto')
  const { structuredContent: amplia } = await buscar({ risk: 'high', limit: 3 })
  assert.deepEqual(
    amplia.notices.map((b) => b.url),
    altas.slice(0, 3).map((b) => `${site}/brecha/${slug(b)}/`),
  )
  assert.equal(amplia.total, altas.length)
  // Las búsquedas amplias solo dan el resumen: el registro no se puede copiar desde aquí.
  assert(!amplia.notices.some((b) => b.whatHappened || b.sources))
  // La búsqueda no distingue las tildes.
  const [conTilde, sinTilde] = await Promise.all(
    ['teléfono', 'telefono'].map((affectedData) => buscar({ affectedData })),
  )
  assert(conTilde.structuredContent.notices.length > 0)
  assert.deepEqual(conTilde, sinTilde)
  const categoriaMcp = categoriasDato.find((categoria) =>
    brechas.some((b) => expone(letrasDe.get(slug(b)), categoria)),
  )
  const casosDato = brechas.filter((b) => expone(letrasDe.get(slug(b)), categoriaMcp))
  const { structuredContent: porDato } = await buscar({
    dataType: categoriaMcp.mcp,
    limit: 10,
  })
  assert.deepEqual(
    porDato.notices.map((b) => b.url),
    casosDato.slice(0, 10).map((b) => `${site}/brecha/${slug(b)}/`),
  )
  assert.equal(porDato.total, casosDato.length)
  for (const argumentos of [
    { dateFrom: '2026-02-30' },
    { dateFrom: '2026-05-01', dateTo: '2026-04-01' },
    { company: '\u0301' },
    { limit: 11 },
    { offset: 3 },
    { riesgo: 'Alto' },
    { dataType: 'salud' },
  ])
    assert((await buscar(argumentos)).isError, JSON.stringify(argumentos))
  // Las versiones anteriores del protocolo empiezan con initialize.
  for (const version of ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05']) {
    assert.equal((await llamar('initialize', { protocolVersion: version })).protocolVersion, version)
    const lista = { jsonrpc: '2.0', id: 1, method: 'tools/list' }
    assert.equal((await mcp(lista, { 'MCP-Protocol-Version': version })).status, 200, version)
  }
  // Desde la 2026-07-28 cada petición lleva su versión en el cuerpo y en las cabeceras.
  const actual = (method, version = '2026-07-28', cabeceras = {}, params = {}) => {
    const _meta = {
      'io.modelcontextprotocol/protocolVersion': version,
      'io.modelcontextprotocol/clientCapabilities': {},
    }
    return mcp(
      { jsonrpc: '2.0', id: 1, method, params: { ...params, _meta } },
      { 'MCP-Protocol-Version': version, 'Mcp-Method': method, ...cabeceras },
    )
  }
  const { result: servidor } = await (await actual('server/discover')).json()
  assert.deepEqual(servidor.supportedVersions, ['2026-07-28'])
  const llamada = await actual(
    'tools/call',
    '2026-07-28',
    { 'Mcp-Name': 'search_breaches' },
    { name: 'search_breaches', arguments: { limit: 1 } },
  )
  const { result: nueva } = await llamada.json()
  assert.equal(nueva.resultType, 'complete')
  assert.equal(nueva.structuredContent.notices.length, 1)
  for (const [respuesta, status, code] of [
    [await actual('server/discover', '2999-01-01'), 400, -32022],
    [await actual('tools/list', '2026-07-28', { 'Mcp-Method': 'ping' }), 400, -32020],
    [await actual('ping'), 404, -32601],
  ]) {
    assert.equal(respuesta.status, status)
    assert.equal((await respuesta.json()).error.code, code)
  }
  const ping = { jsonrpc: '2.0', id: 1, method: 'ping' }
  assert.equal((await (await mcp([ping, ping])).json()).length, 2, 'Lote de mensajes en /mcp')
  assert.equal((await mcp(Array(11).fill(ping))).status, 400, 'Lote demasiado grande en /mcp')
  assert.equal((await mcp({ jsonrpc: '2.0', method: 'notifications/initialized' })).status, 202)
  const web = await mcp(ping, { Origin: 'https://example.org' })
  if (new URL(host).origin === site) {
    assert.equal(web.status, 200)
    assert.equal(web.headers.get('access-control-allow-origin'), '*')
  } else {
    assert.equal(web.status, 403)
    assert.equal(web.headers.get('access-control-allow-origin'), null)
    assert.equal((await mcp(ping, { Origin: new URL(host).origin })).status, 200)
  }
  assert.equal((await mcp(ping, { Origin: 'null' })).status, 403)
  assert.equal((await pedir('/mcp')).status, 405)
  // En el navegador, la dirección lleva a las instrucciones.
  const visita = await fetch(new URL('/mcp', host), {
    headers: { Accept: 'text/html' },
    redirect: 'manual',
  })
  assert.equal(visita.headers.get('location'), '/conectar/')
  console.log(paginas.length + ' páginas verificadas en ' + host)
}
