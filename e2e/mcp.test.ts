import { describe, expect, test } from 'bun:test'

// Con una IP propia, las búsquedas no gastan el límite de otros tests.
const ip = '2001:db8:' + crypto.randomUUID().slice(9, 18).replace('-', ':') + '::1'

/** Empresas de las fichas que devuelve la herramienta. */
async function empresas(argumentos: Record<string, unknown>): Promise<string[]> {
  const res = await Bun.fetch(process.env.E2E_URL + '/mcp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': ip },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'tools/call',
      params: { name: 'search_breaches', arguments: argumentos },
    }),
  })
  const { result } = (await res.json()) as {
    result: { structuredContent: { notices: { company: string }[] } }
  }
  return result.structuredContent.notices.map((ficha) => ficha.company)
}

describe('búsqueda de /mcp', () => {
  test('encuentra los datos afectados con las palabras en cualquier orden', async () => {
    expect(await empresas({ company: 'forus', affectedData: 'DNI IBAN' })).toEqual(['Forus'])
    expect(await empresas({ company: 'forus', affectedData: 'IBAN DNI' })).toEqual(['Forus'])
  })

  test('encuentra una empresa aunque falten palabras de su nombre', async () => {
    expect(await empresas({ company: 'ayuntamiento ejido' })).toEqual(['Ayuntamiento de El Ejido'])
    expect(await empresas({ company: 'ejido ayuntamiento' })).toEqual(['Ayuntamiento de El Ejido'])
  })

  test('descarta las fichas en las que falta alguna palabra', async () => {
    expect(await empresas({ company: 'forus', affectedData: 'DNI pasaporte' })).toEqual([])
    expect(await empresas({ company: 'ayuntamiento forus' })).toEqual([])
  })
})
