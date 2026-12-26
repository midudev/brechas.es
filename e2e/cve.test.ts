import { beforeAll, expect, spyOn, test } from 'bun:test'
import { createHash } from 'node:crypto'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'
import { descargarNvd, leerNvd } from '../scripts/nvd.mjs'
import { ejeMensual } from '../src/data/aepd-formato'
import { tecnologias } from '../src/data/cve-tecnologias'
import datos from '../src/data/cve.json'
import { $, abrir } from './navegador'

beforeAll(() => abrir('/cve/'))

test('cada tecnología sale con su logo, de más a menos fallos', () => {
  const tarjetas = [...document.querySelectorAll('.tecnologias li')]
  expect(tarjetas.length).toBe(tecnologias.length)
  for (const tarjeta of tarjetas) expect($('svg path', tarjeta).getAttribute('d')).toBeTruthy()
  const fallos = tarjetas.map((t) => Number($('strong', t).textContent!.replaceAll('.', '')))
  expect(fallos).toEqual(fallos.toSorted((a, b) => b - a))
})

test('la gráfica tiene una columna por mes, sin huecos', () => {
  const { mensual } = ejeMensual(datos.mensual)
  expect(document.querySelectorAll('.columnas rect').length).toBe(mensual.length)
  const meses = mensual.map(({ periodo }) => periodo)
  const [anio, mes] = meses.at(-1)!.split('-').map(Number)
  expect(meses.length).toBe((anio - Number(meses[0].slice(0, 4))) * 12 + mes)
})

test('el importador del NVD verifica el contenido y conserva fichas partidas entre bloques', async () => {
  const carpeta = mkdtempSync(join(tmpdir(), 'brechas-nvd-test-'))
  const archivo = join(carpeta, 'muestra.gz')
  const detalle = 'Descripción\u2028'.repeat(15_000)
  const texto = `{
  "totalResults" : 2,
  "timestamp" : "2026-03-20T01:02:03.000",
  "vulnerabilities" : [ {
    "cve" : {
      "published" : "2018-02-01"
    }
  }, {
    "cve" : {
      "published" : "2026-02-01",
      "description" : "${detalle}"
    }
  } ]
}`.replaceAll('\n', '\r\n')
  const meta = {
    json: Buffer.byteLength(texto),
    sha256: createHash('sha256').update(texto).digest('hex'),
  }
  try {
    writeFileSync(archivo, gzipSync(texto))
    const fichas: string[] = []
    const contar = (json: string) => fichas.push(JSON.parse(json).cve.description)
    expect(await leerNvd(archivo, 2019, contar, meta)).toBe('2026-03-20')
    expect(fichas).toEqual([detalle])
    const verificar = (esperado?: typeof meta) => leerNvd(archivo, 2019, () => {}, esperado)
    await expect(verificar({ ...meta, json: 42 })).rejects.toThrow()
    await expect(verificar({ ...meta, sha256: '0'.repeat(64) })).rejects.toThrow()
    writeFileSync(archivo, gzipSync(texto.replace('Results" : 2', 'Results" : 3')))
    await expect(verificar()).rejects.toThrow()
  } finally {
    rmSync(carpeta, { recursive: true, force: true })
  }
})

test('si se corta una descarga del NVD, se reintenta una vez sin mezclar los dos cuerpos', async () => {
  const carpeta = mkdtempSync(join(tmpdir(), 'brechas-nvd-test-'))
  const archivo = join(carpeta, 'muestra.gz')
  const peticion = spyOn(globalThis, 'fetch')
  const texto = 'datos de prueba'
  const gzip = gzipSync(texto)
  const sha256 = createHash('sha256').update(texto).digest('hex')
  const meta = `size:${texto.length}\r\ngzSize:${gzip.length}\r\nsha256:${sha256}\r\n`
  const corte = new Error('Descarga interrumpida', { cause: { code: 'UND_ERR_SOCKET' } })
  const incompleto = new ReadableStream<Uint8Array>({
    start(control) {
      control.enqueue(gzip.subarray(0, 8))
    },
    pull(control) {
      control.error(corte)
    },
  })
  try {
    peticion.mockResolvedValueOnce(new Response(meta))
    peticion.mockResolvedValueOnce(new Response(incompleto))
    peticion.mockResolvedValueOnce(new Response(gzip))
    expect(await descargarNvd(2025, archivo)).toEqual({ json: texto.length, sha256 })
    expect(Buffer.from(await Bun.file(archivo).arrayBuffer())).toEqual(gzip)
    expect(peticion).toHaveBeenCalledTimes(3)
    peticion.mockResolvedValueOnce(new Response(meta))
    peticion.mockRejectedValueOnce(corte)
    peticion.mockRejectedValueOnce(corte)
    await expect(descargarNvd(2025, archivo + '.otra')).rejects.toThrow()
    expect(peticion).toHaveBeenCalledTimes(6)
  } finally {
    peticion.mockRestore()
    rmSync(carpeta, { recursive: true, force: true })
  }
})
