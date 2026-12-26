import type { APIRoute } from 'astro'
import { brechas } from 'virtual:registro-estatico'
import cve from '../data/cve.json'
import { categoriasDato, claveDeCategoria, expone } from '../data/categorias'
import { detallar } from '../data/detalle'
import { claveSector, esInstitucion, ruta, vistas } from '../data/filtros'
import { enCa } from '../data/idioma'
import { datos, datosConGuia } from '../data/guias'
import { revisionGuias } from '../data/guias-textos'

export const prerender = true

export const GET: APIRoute = ({ site }) => {
  const reciente = (filas: typeof brechas) => {
    let max = ''
    for (const b of filas) if (b.revision > max) max = b.revision
    return max
  }
  const porEmpresa = Map.groupBy(brechas, (b) => b.empresa)
  const porAnio = Map.groupBy(brechas, (b) => b.fecha.slice(0, 4))
  const porRiesgo = Map.groupBy(brechas, (b) => b.riesgo)
  const porSector = Map.groupBy(brechas, (b) => claveSector(b.sector))
  const letras = new Map(brechas.map((b) => [b, detallar(b.datosOriginales, b.expuestos)] as const))
  const combinaciones = [
    ...[...porAnio].map(([anio, filas]) => [{ anio }, filas] as const),
    ...[...porRiesgo].map(([riesgo, filas]) => [{ riesgo }, filas] as const),
    ...[...porSector].map(([sector, filas]) => [{ sector }, filas] as const),
    ...categoriasDato.flatMap((categoria) => {
      const filas = brechas.filter((b) => expone(letras.get(b)!, categoria))
      return filas.length ? ([[{ dato: claveDeCategoria(categoria) }, filas]] as const) : []
    }),
    [{ reiteradas: true }, brechas.filter((b) => porEmpresa.get(b.empresa)!.length > 1)] as const,
  ]
  const ultima = reciente(brechas)
  const paths: [string, string?][] = [
    ['/', ultima],
    ['/2026/', reciente(porAnio.get('2026') ?? [])],
    ...[
      '/avisar/',
      '/aviso-legal/',
      '/conectar/',
      '/criterios/',
      '/estadisticas/',
      '/manifiesto/',
      '/mis-empresas/',
    ].map((path): [string] => [path]),
    ['/cve/', cve.corte],
    ...['/plazos/', '/proveedores/', '/sanciones/'].map((path): [string, string] => [path, ultima]),
    ...['/guias/', ...datos.map((dato) => datosConGuia[dato].ruta)].map((path): [string, string] => [
      path,
      revisionGuias,
    ]),
    ...vistas.flatMap((vista): [string, string][] => [
      [ruta(vista), ultima],
      // Las listas vacías no se indexan: no hay instituciones en la banca, por ejemplo.
      ...combinaciones
        .filter(
          ([, filas]) =>
            vista === 'brechas' || filas.some((b) => esInstitucion(b) === (vista === 'instituciones')),
        )
        .map(([filtros, filas]): [string, string] => [ruta(vista, filtros), reciente(filas)]),
    ]),
    ...[...porEmpresa].map(([id, filas]): [string, string] => [`/empresa/${id}/`, reciente(filas)]),
    ...brechas.map((b): [string, string] => [`/brecha/${b.slug}/`, b.revision]),
  ]
  const origin = site!.origin
  const urls = paths
    .flatMap(([path, fecha]) => [path, enCa(path)].map((url) => [url, fecha]))
    .map(
      ([path, fecha]) =>
        `<url><loc>${origin}${path}</loc>${fecha ? `<lastmod>${fecha}</lastmod>` : ''}</url>`,
    )
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  )
}
