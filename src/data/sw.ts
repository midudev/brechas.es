import { enCa } from './idioma'

/**
 * Service worker. Solo guarda la página sin conexión, con su CSS y sus fuentes: el registro se pide siempre
 * a la red, para no enseñar fichas antiguas ni dejar en el dispositivo un rastro de las visitadas.
 * Cada compilación cambia el nombre de la caché y así se renueva.
 */
export const codigoSw = (version: string) => `const cache = 'sin-conexion-${version}'
const pagina = '/sin-conexion/'
const catala = '${enCa('/sin-conexion/')}'

addEventListener('install', (e) => {
  skipWaiting()
  e.waitUntil(
    (async () => {
      const guardada = await caches.open(cache)
      const archivos = new Set()
      await Promise.all([pagina, catala].map(async (ruta) => {
        const respuesta = await fetch(ruta, { cache: 'reload' })
        if (!respuesta.ok) throw new Error('Sin página sin conexión')
        const html = await respuesta.clone().text()
        for (const archivo of html.match(/\\/_astro\\/[^"]+\\.(?:css|woff2)/g) || []) archivos.add(archivo)
        await guardada.put(ruta, respuesta)
      }))
      await guardada.addAll([...archivos])
    })(),
  )
})

addEventListener('activate', (e) => {
  e.waitUntil(
    (async () => {
      for (const clave of await caches.keys())
        if (clave.startsWith('sin-conexion-') && clave !== cache) await caches.delete(clave)
      // La página se pide a la vez que arranca el service worker, para no retrasarla.
      // En Firefox, si la precarga falla, sale su página de error en lugar de la nuestra
      const precarga = registration.navigationPreload
      await (navigator.userAgent.includes('Firefox/') ? precarga?.disable() : precarga?.enable())
      await clients.claim()
    })(),
  )
})

const guardado = async (clave, error) => {
  const respuesta = await caches.match(clave, { ignoreVary: true })
  if (respuesta) return respuesta
  throw error
}

addEventListener('fetch', (e) => {
  const { request } = e
  if (request.method !== 'GET') return
  if (request.mode === 'navigate')
    e.respondWith(
      Promise.race([
        (async () => (await e.preloadResponse) || fetch(request))(),
        // Durante los partidos, algunos operadores dejan la conexión colgada
        new Promise((_, rechazar) => setTimeout(rechazar, 10000)),
      ]).catch((error) => guardado(/^\\/ca(?:\\/|$)/.test(new URL(request.url).pathname) ? catala : pagina, error)),
    )
  else if (/^\\/_astro\\/.+\\.(css|woff2)$/.test(new URL(request.url).pathname))
    e.respondWith(guardado(request).catch(() => fetch(request)))
})
`
