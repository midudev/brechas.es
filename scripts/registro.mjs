import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { config, conCuenta } from './config.mjs'

const consultas = [
  'SELECT b.*, e.nombre FROM brechas b JOIN empresas e ON e.id = b.empresa ORDER BY fecha DESC, empresa',
  'SELECT id, nombre, sector, ibex35, gran_empresa, publica, participacion_publica, privacidad FROM empresas ORDER BY id',
  'SELECT empresa, fecha, titulo, url FROM fuentes ORDER BY empresa, fecha, orden',
  'SELECT id, nombre, descripcion FROM origenes ORDER BY id',
  'SELECT * FROM sanciones ORDER BY fecha DESC, empresa',
  // Puede estar vacía: las fichas que nunca se han corregido no tienen cambios.
  'SELECT empresa, fecha, dia, nota FROM cambios ORDER BY empresa, fecha, dia, rowid',
]
const opcionales = 1

/** Aplica en memoria los archivos SQL de una carpeta, en orden. Quien la abre la cierra. */
export function aplicarMigraciones(carpeta) {
  const db = new DatabaseSync(':memory:')
  for (const archivo of readdirSync(carpeta)
    .filter((file) => file.endsWith('.sql'))
    .sort())
    db.exec(readFileSync(carpeta + '/' + archivo, 'utf8'))
  return db
}

function leerMigraciones(carpeta) {
  const db = aplicarMigraciones(carpeta)
  try {
    return consultas.map((sql) => db.prepare(sql).all())
  } finally {
    db.close()
  }
}

function leerD1() {
  const argumentos = ['exec', 'cf', 'd1', 'query', config.baseDatos, '--sql=' + consultas.join(';')]
  const salida = execFileSync('pnpm', argumentos, {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'inherit'],
  })
  const respuestas = JSON.parse(salida)
  const completas = respuestas.slice(0, consultas.length - opcionales).every((r) => r.results.length)
  if (respuestas.length !== consultas.length || !respuestas.every((r) => r.success) || !completas)
    throw new Error('D1 no ha devuelto el registro completo')
  return respuestas.map((r) => r.results)
}

let avisado = false

// Las migraciones no están en el repositorio: sin ellas, como en Workers Builds, se lee la D1 de producción.
// Sin ninguna de las dos, o con REGISTRO=muestra, se usa la selección de fichas de `muestra/`.
export function leerRegistro() {
  const muestra = process.env.REGISTRO === 'muestra' || (!existsSync('migrations') && !conCuenta)
  const [brechas, empresas, fuentes, origenes, sanciones, cambios] = muestra
    ? leerMigraciones('muestra')
    : existsSync('migrations')
      ? leerMigraciones('migrations')
      : leerD1()
  if (muestra && !avisado) {
    avisado = true
    console.warn(`Registro de muestra: ${brechas.length} fichas de ${empresas.length} entidades`)
  }
  return {
    brechas,
    empresas,
    fuentes,
    origenes,
    sanciones,
    cambios,
    historial: Map.groupBy(brechas, (b) => b.empresa),
  }
}
