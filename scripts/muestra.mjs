// Genera `muestra/`: el esquema actual y una selección de fichas para trabajar sin las migraciones ni
// una cuenta de Cloudflare. Solo publica unas pocas fichas, elegidas para que se vean todos los casos
// que tratan las páginas y las pruebas. Vuelve a generarla cuando cambie el esquema.
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { aplicarMigraciones } from './registro.mjs'
import { datos, leerDatos } from '../src/data/guias.ts'
import { riesgos, slug } from '../src/data/registro.ts'

const recientes = 12
const tablas = ['empresas', 'origenes', 'brechas', 'sanciones', 'fuentes', 'cambios']

const ultima = readdirSync('migrations')
  .filter((archivo) => archivo.endsWith('.sql'))
  .sort()
  .at(-1)
const db = aplicarMigraciones('migrations')
const todas = (sql) => db.prepare(sql).all()
const brechas = todas(
  'SELECT b.*, e.ibex35, e.gran_empresa, e.publica, e.participacion_publica, e.privacidad FROM brechas b JOIN empresas e ON e.id = b.empresa ORDER BY fecha DESC, empresa',
)
const sanciones = new Map(todas('SELECT * FROM sanciones').map((s) => [slug(s), s.tipo]))
// Las fuentes sin enlace son correos enviados a clientes.
const porCorreo = new Set(todas("SELECT * FROM fuentes WHERE url = ''").map(slug))
const corregidas = new Set(todas('SELECT empresa, fecha FROM cambios').map(slug))
const porEmpresa = Map.groupBy(brechas, (b) => b.empresa)

// Las más recientes, para la portada, y la primera que cumple cada caso que falte.
const elegidas = new Set(brechas.slice(0, recientes).map(slug))
const criterios = [
  ...riesgos.map((riesgo) => (b) => b.riesgo === riesgo),
  ...datos.map((dato) => (b) => leerDatos(b.expuestos).includes(dato)),
  ...[...new Set(brechas.map((b) => b.fecha.slice(0, 4)))].map(
    (anio) => (b) => b.fecha.startsWith(anio),
  ),
  ...['multa', 'infraccion', 'apercibimiento', 'resolucion'].map(
    (tipo) => (b) => sanciones.get(slug(b)) === tipo,
  ),
  (b) => b.revisar,
  (b) => b.origen,
  (b) => b.proveedor_anonimo,
  (b) => b.incidente && b.deteccion,
  (b) => b.aviso,
  (b) => b.privacidad,
  (b) => b.ibex35,
  (b) => b.gran_empresa,
  (b) => b.publica === 'empresa',
  (b) => b.publica === 'organismo',
  (b) => b.participacion_publica,
  (b) => porCorreo.has(slug(b)),
  (b) => corregidas.has(slug(b)),
  // `pnpm test` propone Iberdrola al buscar «iberdola» y busca «teléfono» en el MCP.
  (b) => b.empresa === 'iberdrola',
  (b) => /tel[eé]fono/i.test(b.datos),
]
for (const cumple of criterios) {
  if (brechas.some((b) => elegidas.has(slug(b)) && cumple(b))) continue
  const caso = brechas.find(cumple)
  if (caso) elegidas.add(slug(caso))
}
// Una entidad con varias brechas y un origen común a varias.
const reiterada = brechas.find((b) => elegidas.has(slug(b)) && porEmpresa.get(b.empresa).length > 1)
for (const b of porEmpresa.get(reiterada.empresa).slice(0, 2)) elegidas.add(slug(b))
const porOrigen = Map.groupBy(
  brechas.filter((b) => b.origen),
  (b) => b.origen,
)
const comun = (b) => b.origen && porOrigen.get(b.origen).length > 1
const conOrigen = brechas.find((b) => elegidas.has(slug(b)) && comun(b)) ?? brechas.find(comun)
for (const b of porOrigen.get(conOrigen.origen).slice(0, 2)) elegidas.add(slug(b))

const casos = brechas.filter((b) => elegidas.has(slug(b)))
const empresas = new Set(casos.map((b) => b.empresa))
const origenes = new Set(casos.map((b) => b.origen).filter(Boolean))
const filtros = {
  empresas: (fila) => empresas.has(fila.id),
  origenes: (fila) => origenes.has(fila.id),
  brechas: (fila) => elegidas.has(slug(fila)),
  sanciones: (fila) => elegidas.has(slug(fila)),
  fuentes: (fila) => elegidas.has(slug(fila)),
  cambios: (fila) => elegidas.has(slug(fila)),
}

const valor = (v) =>
  v === null ? 'NULL' : typeof v === 'string' ? "'" + v.replaceAll("'", "''") + "'" : String(v)
const esquema = todas(
  "SELECT sql FROM sqlite_master WHERE sql IS NOT NULL AND name NOT LIKE 'sqlite_%' ORDER BY rowid",
)
const lineas = [
  `-- Generado con \`pnpm muestra\` con las migraciones hasta la ${ultima.slice(0, 4)}. No lo edites: vuelve a generarlo.`,
  '-- Borra la muestra anterior para que `pnpm datos` la sustituya en la base de datos local.',
  ...tablas.toReversed().map((tabla) => `DROP TABLE IF EXISTS ${tabla};`),
  ...esquema.map(({ sql }) => sql + ';'),
]
for (const tabla of tablas)
  for (const fila of todas(`SELECT * FROM ${tabla} ORDER BY rowid`).filter(filtros[tabla]))
    lineas.push(
      `INSERT INTO ${tabla} (${Object.keys(fila).join(', ')}) VALUES (${Object.values(fila).map(valor).join(', ')});`,
    )
db.close()

// Un número nuevo en cada versión hace que `pnpm datos` la vuelva a aplicar.
const archivo = `muestra/${ultima.slice(0, 4)}_muestra.sql`
rmSync('muestra', { recursive: true, force: true })
mkdirSync('muestra')
writeFileSync(archivo, lineas.join('\n') + '\n')
console.log(`${archivo}: ${casos.length} de ${brechas.length} fichas, de ${empresas.size} entidades`)
