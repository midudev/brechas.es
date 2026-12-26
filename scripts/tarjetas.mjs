import { createHash } from 'node:crypto'
import { availableParallelism } from 'node:os'
import { copyFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createCanvas, GlobalFonts, loadImage } from '@napi-rs/canvas'
import { encodePng8 } from './png8.mjs'
import { laminaAnual } from './lamina-anual.mjs'
import { mosaico } from './mosaico.mjs'
import { pintarFicha } from './tarjeta-ficha.mjs'
import { columnas, rutaMosaico } from '../src/data/mosaico.ts'
import { guiasCa } from '../src/data/guias-ca.ts'
import { elegirIdioma, enCa, nivel as riesgoLocal, sectorLocal } from '../src/data/idioma.ts'
import { traducirRegistro } from './traducciones.mjs'
import {
  articleData,
  avisoDel,
  fecha,
  miniatura,
  original,
  riesgos,
  slug,
} from '../src/data/registro.ts'
import { categoriasDato, claveDeCategoria, expone } from '../src/data/categorias.ts'
import { detallar } from '../src/data/detalle.ts'
import { claveSector, contar as contarListas, ruta } from '../src/data/filtros.ts'
import { datos, datosConGuia, leerDatos } from '../src/data/guias.ts'
import { guias } from '../src/data/guias-textos.ts'

const sha1 = (partes) => {
  const h = createHash('sha1')
  for (const p of partes) h.update(p)
  return h.digest('hex').slice(0, 20)
}

async function enParalelo(elementos, limite, tarea) {
  let indice = 0
  const trabajadores = Array.from({ length: Math.min(limite, elementos.length) }, async () => {
    while (indice < elementos.length) await tarea(elementos[indice++])
  })
  await Promise.all(trabajadores)
}

export async function tarjetas({ dir, registro }) {
  const { empresas, historial, origenes, sanciones } = registro
  const carpetaCache = '.astro/cache-tarjetas'
  await mkdir(carpetaCache, { recursive: true })

  const huellaBuf = await readFile('public/huella.svg')
  const fuentesBuf = []
  for (const family of ['RegistroSerif', 'RegistroSans']) {
    const buf = await readFile('src/fonts/' + family + '.woff2')
    fuentesBuf.push(buf)
    if (!GlobalFonts.register(buf, family)) throw new Error('No se pudo cargar ' + family)
  }
  // El diseño de las fichas entra en la firma: al cambiarlo se renuevan sus tarjetas en caché.
  const diseno = await Promise.all(
    ['scripts/tarjeta-ficha.mjs', 'src/data/titular.ts'].map((archivo) => readFile(archivo)),
  )
  const firmaBase = sha1(['og-v2-png8:', huellaBuf, ...fuentesBuf, ...diseno])
  const huella = await loadImage(huellaBuf)
  const tinta = '#19191b'
  const gris = '#575759'
  const rojo = '#c32a21'
  const concurrencia = Math.max(2, availableParallelism())

  // Cada PNG se lee una sola vez (hash para caché incremental + imagen decodificada solo si hace falta).
  const bytesLogo = new Map()
  const hashLogo = new Map()
  const imagenes = new Map()
  const leerLogo = (id) => {
    let promesa = bytesLogo.get(id)
    if (!promesa) {
      promesa = readFile('public' + original(id))
      bytesLogo.set(id, promesa)
    }
    return promesa
  }
  const firmaLogo = async (id) => {
    let firma = hashLogo.get(id)
    if (!firma) {
      firma = sha1([await leerLogo(id)])
      hashLogo.set(id, firma)
    }
    return firma
  }
  const marcaDe = (id) => {
    let promesa = imagenes.get(id)
    if (!promesa) {
      promesa = leerLogo(id).then((buf) => loadImage(buf))
      imagenes.set(id, promesa)
    }
    return promesa
  }

  const directorios = new Map()
  function crearDirectorio(archivo) {
    const carpeta = new URL('.', archivo).href
    let promesa = directorios.get(carpeta)
    if (!promesa) {
      promesa = mkdir(new URL(carpeta), { recursive: true })
      directorios.set(carpeta, promesa)
    }
    return promesa
  }

  function crearPintor() {
    const canvas = createCanvas(1200, 630)
    const ctx = canvas.getContext('2d')

    function texto(value, x, y, font, color = tinta, max = 1060) {
      ctx.fillStyle = color
      ctx.font = font
      ctx.fillText(value, x, y, max)
    }

    function titular(value, y, max, size) {
      // Equilibra las dos líneas y reduce el cuerpo antes de cortar nombres largos.
      for (; size >= 36; size -= 2) {
        ctx.font = size + 'px RegistroSerif'
        const width = (s) => ctx.measureText(s).width
        if (width(value) <= max) return texto(value, 70, y, ctx.font)
        const words = value.split(' ')
        let best = max
        let lines
        for (let i = 1; i < words.length; i++) {
          const a = words.slice(0, i).join(' ')
          const b = words.slice(i).join(' ')
          const longitud = Math.max(width(a), width(b))
          if (longitud < best) {
            best = longitud
            lines = [a, b]
          }
        }
        if (lines) {
          texto(lines[0], 70, y - size * 0.53, ctx.font)
          texto(lines[1], 70, y + size * 0.53, ctx.font)
          return
        }
      }
      throw new Error('Titular demasiado largo para la tarjeta ' + value)
    }

    return async function guardar({ path, categoria, titulo, pie, detalle, empresa, riesgo }) {
      const file = new URL('og' + path.slice(0, -1) + '.png', dir)
      await crearDirectorio(file)
      const nombreEmpresa = empresa ? historial.get(empresa)[0].nombre : ''
      const clave = sha1([
        firmaBase,
        categoria,
        '\0',
        titulo,
        '\0',
        pie,
        '\0',
        detalle,
        '\0',
        riesgo ?? '',
        '\0',
        nombreEmpresa,
        '\0',
        empresa ? await firmaLogo(empresa) : '',
      ])
      const enCache = join(carpetaCache, 'og-' + clave + '.png')
      const exportar = () => {
        const png8 = encodePng8(ctx.getImageData(0, 0, 1200, 630).data, 1200, 630)
        return Promise.all([writeFile(file, png8), writeFile(enCache, png8)])
      }
      try {
        await copyFile(enCache, file)
        return
      } catch {
        // No estaba en caché: se renderiza y se guarda para los siguientes builds.
      }
      if (riesgo) {
        pintarFicha(ctx, {
          huella,
          marca: await marcaDe(empresa),
          nombre: nombreEmpresa,
          titulo,
          aviso: pie,
          riesgo,
          etiqueta: categoria,
          nivel: detalle,
        })
        return exportar()
      }
      ctx.fillStyle = '#fcfbf8'
      ctx.fillRect(0, 0, 1200, 630)
      ctx.drawImage(huella, 68, 54, 51, 54)
      texto('brechas.es', 132, 98, '50px RegistroSerif')
      ctx.textAlign = 'right'
      texto(categoria.toUpperCase(), 1130, 92, '24px RegistroSans', rojo)
      ctx.textAlign = 'left'
      ctx.fillStyle = '#d6d3cd'
      for (const y of [146, 492]) ctx.fillRect(70, y, 1060, 2)
      if (empresa) {
        const marca = await marcaDe(empresa)
        const scale = 96 / Math.max(marca.width, marca.height)
        const w = marca.width * scale
        const h = marca.height * scale
        ctx.drawImage(marca, 70, 211 + (96 - h) / 2, w, h)
        let size = 58
        while (size > 34) {
          ctx.font = size + 'px RegistroSerif'
          if (ctx.measureText(nombreEmpresa).width <= 936) break
          size -= 2
        }
        texto(nombreEmpresa, 194, 259 + size * 0.35, size + 'px RegistroSerif', tinta, 936)
        titular(titulo, 411, 1060, 57)
      } else titular(titulo, 348, 1060, 86)
      texto(pie, 70, 572, '29px RegistroSans', gris, 650)
      ctx.textAlign = 'right'
      texto(detalle, 1130, 572, '29px RegistroSans', tinta, 385)
      ctx.textAlign = 'left'
      return exportar()
    }
  }

  const letrasPorSlug = new Map(
    registro.brechas.map((b) => [slug(b), detallar(b.datos, leerDatos(b.expuestos))]),
  )

  function componer(brechas, ca) {
    const t = elegirIdioma(ca)
    const contar = (casos) =>
      casos.length === 1
        ? t('1 brecha documentada', '1 bretxa documentada')
        : casos.length + t(' brechas documentadas', ' bretxes documentades')
    const resumen = (path, titulo, total) => ({
      path,
      categoria: t('Registro público', 'Registre públic'),
      titulo,
      pie: total,
      detalle: t('España', 'Espanya'),
    })

    // Las listas de empresas e instituciones de un filtro. Las vacías no tienen tarjeta.
    const publicas = new Map(empresas.map((e) => [e.id, e.publica]))
    const listas = (filtros, detalle, casos) => {
      const recuento = contarListas(
        casos.map((b) => ({ empresa: b.empresa, publica: publicas.get(b.empresa) })),
      )
      return [
        ['empresas', t('Empresas', 'Empreses'), '1 empresa'],
        ['instituciones', t('Instituciones', 'Institucions'), t('1 institución', '1 institució')],
      ]
        .filter(([vista]) => recuento[vista])
        .map(([vista, nombre, una]) =>
          resumen(
            ruta(vista, filtros),
            nombre + t(' con brechas ', ' amb bretxes ') + detalle,
            recuento[vista] === 1 ? una : recuento[vista] + ' ' + t(vista, nombre.toLowerCase()),
          ),
        )
    }

    const sectores = new Map(empresas.map((e) => [e.id, e.sector]))

    const tareas = [
      ...(ca
        ? [resumen('/', 'Bretxes de seguretat i exposició de dades personals', contar(brechas))]
        : []),
      ...brechas.map((b) => ({
        path: '/brecha/' + slug(b) + '/',
        categoria: t('Riesgo estimado', 'Risc estimat'),
        titulo: b.titulo,
        pie: avisoDel(b.fecha, ca) + fecha(b.fecha, false, ca),
        detalle: riesgoLocal(b.riesgo, ca).toLowerCase(),
        empresa: b.empresa,
        riesgo: b.riesgo,
      })),
      ...empresas.map((e) => {
        const casos = historial.get(e.id)
        return {
          path: '/empresa/' + e.id + '/',
          categoria: t(
            'Historial de empresa',
            e.publica === 'organismo' ? 'Historial de la institució' : 'Historial de l’empresa',
          ),
          titulo: contar(casos),
          pie:
            t('Último aviso del ', 'Darrer avís ' + articleData(casos[0].fecha, 'de')) +
            fecha(casos[0].fecha, false, ca),
          detalle: sectorLocal(e.sector, ca),
          empresa: e.id,
        }
      }),
      ...listas({}, t('de seguridad', 'de seguretat'), brechas),
      resumen(
        '/brechas/',
        t('Todas las brechas de seguridad', 'Totes les bretxes de seguretat'),
        contar(brechas),
      ),
      ...[...Map.groupBy(brechas, (b) => b.fecha.slice(0, 4))].flatMap(([anio, casos]) => [
        resumen(
          ruta('brechas', { anio }),
          t('Brechas de seguridad de ', 'Bretxes de seguretat del ') + anio,
          contar(casos),
        ),
        ...listas({ anio }, t('de ', 'del ') + anio, casos),
      ]),
      ...riesgos.flatMap((riesgo) => {
        const casos = brechas.filter((b) => b.riesgo === riesgo)
        const nivel = t('de riesgo ', 'de risc ') + riesgoLocal(riesgo, ca).toLowerCase()
        return [
          resumen(ruta('brechas', { riesgo }), t('Brechas ', 'Bretxes ') + nivel, contar(casos)),
          ...listas({ riesgo }, nivel, casos),
        ]
      }),
      ...[...Map.groupBy(brechas, (b) => sectores.get(b.empresa))].flatMap(([nombre, casos]) => {
        const sector = claveSector(nombre)
        return [
          resumen(
            ruta('brechas', { sector }),
            t('Brechas del sector ', 'Bretxes del sector ') + sectorLocal(nombre, ca),
            contar(casos),
          ),
          ...listas({ sector }, 'del sector ' + sectorLocal(nombre, ca), casos),
        ]
      }),
      ...categoriasDato.flatMap((categoria) => {
        const casos = brechas.filter((b) => expone(letrasPorSlug.get(slug(b)), categoria))
        if (!casos.length) return []
        const dato = claveDeCategoria(categoria)
        const detalle = t('con ' + categoria.conEs, 'amb ' + categoria.conCa)
        return [
          resumen(
            ruta('brechas', { dato }),
            t('Brechas de seguridad ', 'Bretxes de seguretat ') + detalle,
            contar(casos),
          ),
          ...listas({ dato }, detalle, casos),
        ]
      }),
      ...[brechas.filter((b) => historial.get(b.empresa).length > 1)].flatMap((casos) => [
        resumen(
          ruta('brechas', { reiteradas: true }),
          t('Entidades con varias brechas', 'Entitats amb diverses bretxes'),
          contar(casos),
        ),
        ...listas({ reiteradas: true }, t('en más de una ocasión', 'en més d’una ocasió'), casos),
      ]),
      resumen(
        '/estadisticas/',
        t('Estadísticas de brechas de datos en España', 'Estadístiques de bretxes de dades a Espanya'),
        t('Informes de la AEPD', 'Informes de l’AEPD'),
      ),
      resumen(
        '/cve/',
        t('Fallos de seguridad publicados cada mes', 'Errors de seguretat publicats cada mes'),
        t('Por tecnología', 'Per tecnologia'),
      ),
      resumen(
        '/avisar/',
        t('Avisar de una brecha de seguridad', 'Avisar d’una bretxa de seguretat'),
        t('Formulario cifrado', 'Formulari xifrat'),
      ),
      resumen(
        '/criterios/',
        t('Cómo verificamos las brechas de seguridad', 'Com verifiquem les bretxes de seguretat'),
        t('Criterios y privacidad', 'Criteris i privacitat'),
      ),
      resumen(
        '/aviso-legal/',
        t('Aviso legal', 'Avís legal'),
        t('Titular y condiciones', 'Titular i condicions'),
      ),
      resumen(
        '/manifiesto/',
        t(
          'Manifiesto ciudadano por la protección de datos',
          'Manifest ciutadà per la protecció de dades',
        ),
        t('Ocho peticiones ciudadanas', 'Vuit peticions ciutadanes'),
      ),
      resumen(
        '/guias/',
        t('Qué hacer si se han filtrado tus datos', 'Què pots fer si s’han filtrat les teves dades'),
        t('Guías paso a paso', 'Guies pas a pas'),
      ),
      ...datos.map((dato) =>
        resumen(
          datosConGuia[dato].ruta,
          (ca ? guiasCa : guias)[dato].titulo,
          t('Guía paso a paso', 'Guia pas a pas'),
        ),
      ),
      resumen(
        '/mis-empresas/',
        t('Qué datos tuyos se pueden cruzar', 'Quines dades teves es poden creuar'),
        t('La lista no sale de tu navegador', 'La llista no surt del navegador'),
      ),
      resumen(
        '/conectar/',
        t('Pregunta al registro desde tu IA', 'Pregunta al registre des de la teva IA'),
        t('Claude, ChatGPT y otros asistentes', 'Claude, ChatGPT i altres assistents'),
      ),
      resumen(
        '/plazos/',
        t('Cuánto tardan las empresas en avisar', 'Quant triguen les empreses a avisar'),
        t('Del incidente al aviso, en días', 'De l’incident a l’avís, en dies'),
      ),
      resumen(
        '/proveedores/',
        t(
          'Proveedores atacados: un fallo, muchas empresas',
          'Proveïdors atacats, un sol error i moltes empreses',
        ),
        origenes.length + t(' orígenes identificados', ' orígens identificats'),
      ),
      resumen(
        '/sanciones/',
        t('Multas y sanciones por brechas de datos', 'Multes i sancions per bretxes de dades'),
        sanciones.filter((s) => s.tipo === 'multa').length + t(' multas', ' multes'),
      ),
    ]

    return ca ? tareas.map((tarjeta) => ({ ...tarjeta, path: enCa(tarjeta.path) })) : tareas
  }

  const tareas = [
    ...componer(registro.brechas, false),
    ...componer(traducirRegistro(registro).brechas, true),
  ]

  // Genera las tarjetas OG con un pool acotado de lienzos en paralelo (o copia desde caché incremental).
  let indiceTarjeta = 0
  await Promise.all(
    Array.from({ length: Math.min(concurrencia, tareas.length) }, async () => {
      const guardar = crearPintor()
      while (indiceTarjeta < tareas.length) await guardar(tareas[indiceTarjeta++])
    }),
  )

  // El informe tiene una portada horizontal y una lámina vertical descargable.
  for (const ca of [false, true]) {
    const base = ca ? 'ca/2026' : '2026'
    await writeFile(new URL('og/' + base + '.png', dir), laminaAnual(registro.brechas, ca, false))
    await writeFile(new URL(base + '/resumen.png', dir), laminaAnual(registro.brechas, ca, true))
  }

  // Los logos ya están leídos. Respeta el orden del índice: define la posición de cada empresa.
  const firmas = await Promise.all(empresas.map(({ id }) => firmaLogo(id)))
  const firmaMosaico = sha1([`mosaico-48-q50-s6:${columnas}:`, ...firmas])
  const cacheMosaico = join(carpetaCache, 'mosaico-' + firmaMosaico + '.avif')
  const archivoMosaico = new URL(rutaMosaico.slice(1), dir)
  try {
    await copyFile(cacheMosaico, archivoMosaico)
  } catch {
    const imagen = await mosaico(empresas, marcaDe)
    await Promise.all([writeFile(archivoMosaico, imagen), writeFile(cacheMosaico, imagen)])
  }

  // Los logos se muestran a 24–40 px. 64 px cubre >2x retina en listas/fichas y ahorra ~26 % en AVIF.
  await enParalelo(empresas, concurrencia, async ({ id }) => {
    const destino = (path) => new URL(path.slice(1), dir)
    const archivoAvif = destino(miniatura(id))
    const clave = sha1(['avif-64-q45-s4:', await firmaLogo(id)])
    const enCache = join(carpetaCache, 'logo-' + clave + '.avif')
    try {
      await copyFile(enCache, archivoAvif)
    } catch {
      const marca = await marcaDe(id)
      const mayor = Math.max(marca.width, marca.height)
      const lado = Math.min(64, mayor)
      const w = (marca.width * lado) / mayor
      const h = (marca.height * lado) / mayor
      const icono = createCanvas(lado, lado)
      const pincel = icono.getContext('2d')
      pincel.imageSmoothingQuality = 'high'
      pincel.drawImage(marca, (lado - w) / 2, (lado - h) / 2, w, h)
      const avif = await icono.encode('avif', { quality: 45, speed: 4, threads: 1 })
      await Promise.all([writeFile(archivoAvif, avif), writeFile(enCache, avif)])
    }
    await rm(destino(original(id)))
  })
}
