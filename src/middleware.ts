import { defineMiddleware } from 'astro:middleware'
import { waitUntil } from 'cloudflare:workers'
import { version } from './data/almacen'
import { sinIdioma } from './data/idioma'
import { ordenDe } from './data/filtros'
import { origenTurnstile } from './data/turnstile'
import serif from './fonts/RegistroSerif.woff2?url'
import sans from './fonts/RegistroSans.woff2?url'

// Cloudflare aplica public/_headers solo a los archivos estáticos.
const cabeceras = {
  'Strict-Transport-Security': 'max-age=31536000',
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
}

function proteger(original: Response) {
  const respuesta = new Response(original.body, original)
  for (const [nombre, valor] of Object.entries(cabeceras)) respuesta.headers.set(nombre, valor)
  return respuesta
}

// Lo que ven el navegador y las cachés ajenas, que no saben cuándo cambian los datos.
const publica = 'public, max-age=60, stale-while-revalidate=60, s-maxage=60'
const enlaceFuentes = `<${serif}>; rel=preload; as=font; type="font/woff2"; crossorigin, <${sans}>; rel=preload; as=font; type="font/woff2"; crossorigin`
// Early Hints (103) completos por tipo de ruta SSR (fuentes + CSS bloqueantes aprendidos sin bufferizar).
const hintsPorTipo = new Map<string, string>()
const tipoRuta = (pathname: string) =>
  pathname === '/' ? '/' : esListado(pathname) ? 'listado' : pathname === '/avisar/' ? '/avisar/' : ''
const decodificadorCabecera = new TextDecoder()

function registrarHintsCss(tipo: string, cuerpo: Uint8Array) {
  if (!tipo || hintsPorTipo.has(tipo)) return
  const inicio = decodificadorCabecera.decode(cuerpo.subarray(0, 8192))
  const estilos: string[] = []
  for (const [, href] of inicio.matchAll(/<link rel="stylesheet" href="(\/_astro\/[\w.-]+\.css)"/g))
    estilos.push(`<${href}>; rel=preload; as=style`)
  if (estilos.length) hintsPorTipo.set(tipo, `${enlaceFuentes}, ${estilos.join(', ')}`)
}

// Con CSS externo (/ _astro/*.css) los únicos scripts inline son el tema y Transiciones.astro, con su hash fijado en build.
// Esto elimina `await original.text()` y el cálculo SHA-256 en runtime, habilitando streaming HTML real.
const cspParcial =
  "default-src 'none'; img-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"
const cspBase = `default-src 'self'; script-src 'self' '${import.meta.env.BRECHAS_TEMA_HASH}'; style-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'`
const cspConTransiciones = `default-src 'self'; script-src 'self' '${import.meta.env.BRECHAS_TEMA_HASH}' '${import.meta.env.BRECHAS_TRANSICIONES_HASH}'; style-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'`

const usaTransiciones = (pathname: string) => pathname === '/' || esListado(pathname)
const esListado = (pathname: string) => /^\/(?:brechas|empresas|instituciones)(?:\/|$)/.test(pathname)

// Caché LRU en memoria del isolate para las rutas más calientes (<0,2 ms sin I/O de Cache API).
interface EntradaRam {
  cuerpo: Uint8Array<ArrayBuffer>
  status: number
  headers: [string, string][]
  expira: number
}
const maxEntradasRam = 20
const maxBytesRam = 3 * 1024 * 1024
const ram = new Map<string, EntradaRam>()
let bytesRam = 0

function leerRam(clave: string) {
  const entrada = ram.get(clave)
  if (!entrada) return undefined
  if (Date.now() > entrada.expira) {
    ram.delete(clave)
    bytesRam -= entrada.cuerpo.byteLength
    return undefined
  }
  // Renueva posición LRU.
  ram.delete(clave)
  ram.set(clave, entrada)
  return entrada
}

async function guardarRam(clave: string, respuesta: Response, ttlMs: number, tipo = '') {
  const cuerpo = new Uint8Array(await respuesta.arrayBuffer())
  if (tipo) registrarHintsCss(tipo, cuerpo)
  if (cuerpo.byteLength > 512 * 1024) return
  const previa = ram.get(clave)
  if (previa) {
    bytesRam -= previa.cuerpo.byteLength
    ram.delete(clave)
  }
  while (ram.size >= maxEntradasRam || bytesRam + cuerpo.byteLength > maxBytesRam) {
    const primera = ram.keys().next().value
    if (!primera) break
    bytesRam -= ram.get(primera)!.cuerpo.byteLength
    ram.delete(primera)
  }
  const headers: [string, string][] = []
  respuesta.headers.forEach((v, k) => {
    if (k !== 'age') headers.push([k, v])
  })
  ram.set(clave, { cuerpo, status: respuesta.status, headers, expira: Date.now() + ttlMs })
  bytesRam += cuerpo.byteLength
}

// Lo que cambia con cada visita se añade después de la caché.
function entregar(
  respuesta: Response | EntradaRam,
  request: Request,
  pathname: string,
  parcial: boolean,
  esHead: boolean,
) {
  // No copiar el cuerpo de memoria a una Response si el cliente solo necesita las cabeceras.
  const memoria = 'cuerpo' in respuesta
  const headers = memoria ? new Headers(respuesta.headers) : respuesta.headers
  if (memoria) headers.set('Cache-Control', publica)
  const condicion = request.headers.get('If-None-Match')
  const etag = condicion && headers.get('ETag')
  // Comprueba una representación existente y su etiqueta completa, nunca un prefijo ni un 404.
  if (etag && respuesta.status === 200 && !parcial && pathname !== '/avisar/') {
    const etiqueta = etag.replace(/^W\//, '')
    if (
      condicion &&
      (condicion === '*' || condicion.split(',').some((t) => t.trim().replace(/^W\//, '') === etiqueta))
    ) {
      if (!memoria && respuesta.body) waitUntil(respuesta.body.cancel())
      headers.delete('Content-Length')
      headers.set('Vary', esListado(pathname) ? 'Sec-CH-UA-Mobile, X-Parcial' : 'Sec-CH-UA-Mobile')
      return new Response(null, { status: 304, headers })
    }
  }
  const csp = headers.get('Content-Security-Policy')
  if (parcial) headers.set('Vary', 'X-Parcial')
  else if (csp) {
    headers.set('Vary', esListado(pathname) ? 'Sec-CH-UA-Mobile, X-Parcial' : 'Sec-CH-UA-Mobile')
    // Early Hints (103): Cloudflare empieza a enviar fuentes y CSS antes del primer byte de HTML.
    if (respuesta.status === 200)
      headers.set('Link', hintsPorTipo.get(tipoRuta(pathname)) ?? enlaceFuentes)
    // Bot Fight Mode añade a cada página un script de 25 KB que solo se ejecuta si la política lleva
    // un nonce. Se permite donde se reciben mensajes; en el resto, el navegador no llega a pedirlo.
    if (pathname === '/avisar/') {
      headers.set('Cross-Origin-Opener-Policy', 'same-origin')
      const nonce = crypto.getRandomValues(new Uint8Array(16)).toBase64()
      headers.set(
        'Content-Security-Policy',
        csp.replace("script-src 'self'", `$& 'nonce-${nonce}' ${origenTurnstile}`) +
          `; frame-src ${origenTurnstile}`,
      )
      headers.set('Cache-Control', 'private, no-store')
      headers.delete('ETag')
    }
    // Chrome prepara la página siguiente al pulsar un enlace. En el móvil no: cada toque para
    // desplazarse por la lista pediría una ficha.
    if (request.headers.get('Sec-CH-UA-Mobile') === '?0')
      headers.set('Speculation-Rules', '"/precarga.json"')
  }
  if (esHead) return new Response(null, { status: respuesta.status, headers })
  return memoria ? new Response(respuesta.cuerpo, { status: respuesta.status, headers }) : respuesta
}

export const onRequest = defineMiddleware(async ({ isPrerendered, request, url }, next) => {
  if (isPrerendered || !import.meta.env.PROD) return next()
  if (url.pathname.startsWith('/api/') || url.pathname === '/mcp' || url.pathname === '/mcp/')
    return proteger(await next())
  // Rechaza sondas de escáneres (.php, .env, .git, wp-*) antes de consultar versión, caché o Astro.
  if (
    /\.(?:php|env|git|sql|bak|asp|aspx|jsp|cgi|ini|log|yml|yaml|map|old|orig|save|swp)$/i.test(
      url.pathname,
    ) ||
    /^\/(?:\.env|\.git|wp-(?:admin|login|content|includes)|xmlrpc|cgi-bin|phpmyadmin)/i.test(
      url.pathname,
    )
  ) {
    return new Response(null, {
      status: 404,
      headers: { ...cabeceras, 'Cache-Control': 'public, max-age=86400' },
    })
  }
  const ruta = sinIdioma(url.pathname)
  if (url.pathname === '/ca' || /^\/(avisar|(brecha|empresa)\/[a-z0-9-]+)$/.test(ruta)) {
    return new Response(null, {
      status: 301,
      headers: {
        ...cabeceras,
        Location: url.pathname + '/' + url.search,
        'Cache-Control': 'public, max-age=86400',
      },
    })
  }

  const esHead = request.method === 'HEAD'
  const esLectura = request.method === 'GET' || esHead
  const lista = esListado(ruta)
  // Solo los listados admiten ?q=: evita que ?q= en otras páginas sirva para saltarse la caché.
  const busqueda = lista && url.searchParams.has('q')
  const parcial = lista && request.headers.get('X-Parcial') === '1'
  const esAviso = ruta === '/avisar/'
  const esPortada = ruta === '/'
  const redirigeFiltro =
    lista &&
    (url.searchParams.has('anio') ||
      url.searchParams.has('riesgo') ||
      url.searchParams.has('sector') ||
      url.searchParams.has('dato') ||
      url.searchParams.has('reiteradas'))
  const cacheable = esLectura && !busqueda && !redirigeFiltro

  const cache = (caches as unknown as { default: Cache }).default
  // Solo portada y listados dependen de D1; /avisar/, redirecciones y 404 nunca consultan version().
  const necesitaDatos = esPortada || (lista && url.pathname.endsWith('/'))
  const datos = cacheable && necesitaDatos ? await version().catch(() => undefined) : undefined
  const versionClave =
    cacheable && esAviso
      ? import.meta.env.BRECHAS_BUILD
      : datos
        ? esPortada
          ? `${import.meta.env.BRECHAS_BUILD}-${datos}-${new Date().toISOString().slice(0, 10)}`
          : `${import.meta.env.BRECHAS_BUILD}-${datos}`
        : undefined
  let clave: URL | undefined
  let etag: string | undefined
  if (versionClave) {
    // Solo cuentan los parámetros que cambian la página. El ETag distingue también la ruta y el orden.
    clave = new URL(url)
    clave.search = ''
    const orden = lista && ordenDe(url.searchParams.get('orden'))
    if (orden) clave.searchParams.set('orden', orden)
    if (parcial) clave.searchParams.set('_parcial', '1')
    if (!parcial && !esAviso)
      etag = `W/"${versionClave.replaceAll(' ', '-')}${clave.pathname}${clave.search}"`
    clave.searchParams.set('_version', versionClave)

    const enRam = leerRam(clave.href)
    if (enRam) return entregar(enRam, request, ruta, parcial, esHead)
    const guardada = await cache.match(clave).catch(() => undefined)
    if (guardada?.status === 200) {
      const respuesta = new Response(guardada.body, guardada)
      respuesta.headers.delete('Age')
      respuesta.headers.delete('Date')
      respuesta.headers.delete('CF-Cache-Status')
      waitUntil(
        guardarRam(clave.href, respuesta.clone(), esPortada ? 3_600_000 : 21_600_000, tipoRuta(ruta)),
      )
      respuesta.headers.set('Cache-Control', publica)
      return entregar(respuesta, request, ruta, parcial, esHead)
    }
  }

  const respuesta = proteger(await next())
  const { headers, status } = respuesta
  const html = headers.get('Content-Type')?.startsWith('text/html')
  if (html) {
    const csp = usaTransiciones(ruta) && status === 200 ? cspConTransiciones : cspBase
    headers.set('Content-Security-Policy', parcial && status === 200 ? cspParcial : csp)
  }

  if (busqueda || headers.has('Set-Cookie')) {
    headers.set('Cache-Control', 'private, no-store')
  } else if (clave && html && status === 200) {
    if (etag) headers.set('ETag', etag)
    if (!esHead) {
      // La copia compartida del formulario nunca incluye el nonce, que se añade al entregar.
      headers.set('Cache-Control', esPortada ? 'public, s-maxage=86400' : 'public, s-maxage=604800')
      waitUntil(cache.put(clave, respuesta.clone()))
      waitUntil(
        guardarRam(clave.href, respuesta.clone(), esPortada ? 3_600_000 : 21_600_000, tipoRuta(ruta)),
      )
    }
    headers.set('Cache-Control', publica)
  } else if (esLectura && status === 404) {
    headers.set('Cache-Control', 'public, max-age=60, s-maxage=60')
  }
  return entregar(respuesta, request, ruta, parcial, esHead)
})
