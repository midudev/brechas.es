import { expect, spyOn, test } from 'bun:test'
import { createRequire } from 'node:module'
import { esAsistente } from '../src/data/asistentes'
import { leerCuerpo } from '../src/data/cuerpo'
import { filasBrechas, filasEmpresas } from '../src/data/filas'
import { cabecera } from '../src/data/filtros'
import { esPersona } from '../src/data/turnstile'

const pedir = (ruta: string, opciones?: RequestInit) =>
  Bun.fetch(process.env.E2E_URL + ruta, { redirect: 'manual', ...opciones })

test('SVGO conserva los estilos del SVG con las versiones corregidas de los selectores', () => {
  const { optimize } = createRequire(import.meta.resolve('astro'))('svgo')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg">
    <style>g > path.trazo[role="img"] {fill:#0369a1} .sobrante {stroke:red}</style>
    <g><path role="img" class="trazo" d="M1 1h7v7H1z"/></g></svg>`
  const { data } = optimize(svg)
  expect(data).toContain('#0369a1')
  expect(data).not.toContain('sobrante')
})

test('el ETag distingue la ruta, los filtros y el orden, incluso desde caché', async () => {
  const pagina = await pedir('/brechas/')
  const etag = pagina.headers.get('etag')!
  expect(etag).toBeTruthy()
  await pagina.body?.cancel()
  const consultar = (ruta: string, valor = etag) => pedir(ruta, { headers: { 'If-None-Match': valor } })
  expect((await consultar('/brechas/')).status).toBe(304)
  const cabeceras = await pedir('/brechas/', { method: 'HEAD' })
  expect(cabeceras.status).toBe(200)
  expect(cabeceras.headers.get('etag')).toBe(etag)
  expect(cabeceras.body).toBeNull()
  const vigente = await pedir('/brechas/', { method: 'HEAD', headers: { 'If-None-Match': etag } })
  expect(vigente.status).toBe(304)
  expect(vigente.headers.get('vary')).toBe(pagina.headers.get('vary'))
  expect(vigente.body).toBeNull()
  expect((await consultar('/brechas/', '"otra", ' + etag.slice(2))).status).toBe(304)
  expect((await consultar('/brechas/', 'otra-' + etag)).status).toBe(200)
  for (const ruta of ['/empresas/', '/brechas/2026/', '/brechas/?orden=antiguas']) {
    const res = await consultar(ruta)
    expect(res.status).toBe(200)
    expect(res.headers.get('etag')).not.toBe(etag)
    await res.body?.cancel()
  }
  expect((await consultar('/brechas/inexistente/')).status).toBe(404)
  expect((await consultar('/brechas/2026')).status).toBe(301)
})

test('las búsquedas y el formulario no se almacenan en el navegador', async () => {
  for (const ruta of ['/brechas/?q=dni', '/empresas?q=banco', '/instituciones/?q=salud', '/avisar/']) {
    const respuesta = await pedir(ruta)
    expect(respuesta.headers.get('cache-control')).toContain('no-store')
    expect(respuesta.headers.get('etag')).toBeNull()
    await respuesta.body?.cancel()
  }
  const nonce = async () => {
    const res = await pedir('/avisar/')
    await res.body?.cancel()
    return res.headers.get('Content-Security-Policy')?.match(/'nonce-([^']+)'/)?.[1]
  }
  const primero = await nonce()
  expect(primero).toBeTruthy()
  expect(await nonce()).not.toBe(primero)
})

test('las respuestas parciales tienen CSP propia y quedan separadas del HTML con scripts', async () => {
  for (const ruta of ['/brechas/', '/brechas/?q=dni']) {
    const parcial = await pedir(ruta, { headers: { 'X-Parcial': '1' } })
    expect(parcial.headers.get('vary')).toContain('X-Parcial')
    expect(parcial.headers.get('Content-Security-Policy')).toContain("default-src 'none'")
    expect(await parcial.text()).not.toContain('<script')
    const completa = await pedir(ruta)
    expect(completa.headers.get('vary')).toContain('X-Parcial')
    expect(completa.headers.get('Content-Security-Policy')).toContain("script-src 'self' 'sha256-")
    expect(await completa.text()).toContain('<script')
  }
})

test('se aplican las cabeceras a páginas, archivos, redirecciones y API', async () => {
  for (const ruta of ['/', '/criterios/', '/avisar', '/cve/', '/mcp', '/api/aviso']) {
    const res = await pedir(ruta)
    expect(res.headers.get('x-content-type-options')).toBe('nosniff')
    expect(res.headers.get('strict-transport-security')).toBe('max-age=31536000')
    expect(res.headers.get('referrer-policy')).toBe('no-referrer')
    await res.body?.cancel()
  }
})

test('el borrador y la lista personal se aíslan de las pestañas de otras webs', async () => {
  for (const ruta of ['/avisar/', '/mis-empresas/']) {
    const res = await pedir(ruta)
    expect(res.headers.get('cross-origin-opener-policy')).toBe('same-origin')
    await res.body?.cancel()
  }
})

test('se limita el cuerpo recibido aunque llegue a trozos y sin longitud declarada', async () => {
  function leer(limite: number) {
    const body = new ReadableStream<Uint8Array>({
      start(control) {
        for (const grupo of [[1, 2], [3], [4, 5]]) control.enqueue(Uint8Array.from(grupo))
        control.close()
      },
    })
    return leerCuerpo(new Request('https://example.org/', { method: 'POST', body }), limite)
  }
  expect(await leer(5)).toEqual(Uint8Array.from([1, 2, 3, 4, 5]))
  expect(await leer(4)).toBeNull()
  expect(await leer(1)).toBeNull()
})

test('el resultado de Turnstile debe corresponder al dominio y a la acción del aviso', async () => {
  const pedir = spyOn(globalThis, 'fetch')
  const comprobar = () => esPersona('token', 'brechas.es', 'solo-para-el-test')
  const valido = { success: true, hostname: 'brechas.es', action: 'aviso' }
  try {
    for (const respuesta of [
      { success: true },
      { ...valido, hostname: 'otro.test' },
      { ...valido, action: 'otra' },
      { ...valido, success: false },
    ]) {
      pedir.mockResolvedValueOnce(Response.json(respuesta))
      expect(await comprobar()).toBe(false)
    }
    pedir.mockResolvedValueOnce(Response.json(valido))
    expect(await comprobar()).toBe(true)
    pedir.mockResolvedValueOnce(Response.json(valido, { status: 503 }))
    await expect(comprobar()).rejects.toThrow()
    pedir.mockResolvedValueOnce(Response.json({ ...valido, extra: 'a'.repeat(16_384) }))
    await expect(comprobar()).rejects.toThrow()
    await expect(esPersona('token', 'brechas.es', 'local')).rejects.toThrow()
    pedir.mockResolvedValueOnce(Response.json(valido))
    expect(await esPersona('token', 'localhost', 'solo-para-el-test')).toBe(false)
  } finally {
    pedir.mockRestore()
  }
})

test('las consultas simultáneas comparten la lista de redes y al caducar se vuelve a validar', async () => {
  const reloj = spyOn(Date, 'now')
  const pedir = spyOn(globalThis, 'fetch')
  const ahora = Date.now()
  const ip = '192.0.2.5'
  try {
    pedir.mockResolvedValueOnce(Response.json({ prefixes: [{ ipv4Prefix: '192.0.2.0/29' }] }))
    expect(await Promise.all([esAsistente(ip), esAsistente('192.0.2.20')])).toEqual([true, false])
    expect(pedir).toHaveBeenCalledTimes(1)
    reloj.mockReturnValue(ahora + 86_410_000)
    pedir.mockResolvedValueOnce(Response.json({ prefixes: [{ ipv4Prefix: '0.0.0.0/0' }] }))
    expect(await esAsistente(ip)).toBe(false)
    expect(await esAsistente(ip)).toBe(false)
    expect(pedir).toHaveBeenCalledTimes(2)
    reloj.mockReturnValue(ahora + 86_480_000)
    pedir.mockResolvedValueOnce(Response.json({ prefixes: [{ ipv4Prefix: ip + '/32' }] }))
    expect(await esAsistente(ip)).toBe(true)
    expect(pedir).toHaveBeenCalledTimes(3)
  } finally {
    pedir.mockRestore()
    reloj.mockRestore()
  }
})

test('las filas escapan los textos y los atributos también al reutilizarlas', () => {
  const nombre = 'A & B "<prueba>"'
  const empresa = {
    nombre,
    id: 'grupo" prueba="x',
    ultima: '2026-01-01',
    brechas: 1,
    ibex35: nombre + ' grupo',
    gran_empresa: 1,
    publica: null,
    participacion_publica: nombre,
  }
  const caso = {
    ...empresa,
    empresa: empresa.id,
    riesgo: 'Alto' as const,
    fecha: empresa.ultima,
    revisar: true,
    resumen: nombre,
  }
  for (const html of [
    filasEmpresas([empresa], 'empresas'),
    filasBrechas([caso], {}, 0),
    filasBrechas([caso], {}, 0),
  ]) {
    expect(html).toContain('A &amp; B &quot;&lt;prueba&gt;&quot;')
    expect(html).not.toContain(' prueba="x')
    expect(html).not.toContain('<prueba>')
  }
  expect(filasBrechas([caso])).toContain('loading="eager"')
})

test('la cabecera de ordenación escapa los enlaces generados con los filtros', () => {
  const html = cabecera({ sector: 'salud" onclick="alert(1)', dato: "dni' prueba='x", q: 'a&b' })
  expect(html).toContain(
    'href="/brechas/sector-salud&quot; onclick=&quot;alert(1)/dato-dni&#x27; prueba=&#x27;x/?q=a%26b&amp;orden=antiguas"',
  )
  expect(html).not.toContain(' onclick="')
  expect(html).not.toContain(" prueba='x")
})
