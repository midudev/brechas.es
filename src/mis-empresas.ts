// «Mis empresas»: cruza las que has marcado con el registro. La lista no sale del navegador.
// Los logos salen de una sola imagen con todos: pedirlos sueltos revelaría qué empresas ha marcado cada persona.
import type { RegistroCliente } from 'virtual:registro-estatico'
import { contiene, palabras } from './data/busqueda'
import { datosCruzables } from './data/cruce'
import { guardarMias, leerMias } from './data/mias'
import { columnas, posicion, rutaMosaico } from './data/mosaico'
import { parecidos } from './data/parecidos'
import { idioma, nivel } from './data/idioma'
import { avisoDel, fecha, riesgos } from './data/registro'

const { ca, t, lang, enlace: rutaLocal } = idioma(location)
const cruzables = datosCruzables(ca)

interface Caso {
  fecha: string
  riesgo: number
  resumen: string
  letras: string
}
interface Empresa {
  id: string
  nombre: string
  texto: string
  /** Posición de su logo en la imagen que los lleva todos. */
  logo: string
  casos: Caso[]
}

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T
const campo = $<HTMLInputElement>('empresa')
const resultados = $('resultados')
const estado = $('estado')
const maximo = 8
const limpiar = (s: string) =>
  s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, ' ').trim()

let empresas = new Map<string, Empresa>()
let catalogo: Empresa[] = []

type Hijo = Node | string
function crear<K extends keyof HTMLElementTagNameMap>(
  etiqueta: K,
  propiedades: Partial<HTMLElementTagNameMap[K]> = {},
  ...hijos: Hijo[]
) {
  const elemento = Object.assign(document.createElement(etiqueta), propiedades)
  elemento.append(...hijos)
  return elemento
}
const enlace = (href: string, ...hijos: Hijo[]) => crear('a', { href: rutaLocal(href) }, ...hijos)
/** El logo es decorativo: el nombre va siempre al lado. */
function pintarLogo({ logo }: Empresa) {
  const hueco = crear('span', { className: 'logo-mia', ariaHidden: 'true' })
  hueco.style.backgroundImage = `url(${rutaMosaico}?v=${import.meta.env.BRECHAS_BUILD})`
  hueco.style.backgroundSize = columnas * 100 + '% auto'
  hueco.style.backgroundPosition = logo
  return hueco
}
const unir = new Intl.ListFormat(lang, { type: 'conjunction' })

/** Nombres enlazados a su historial, separados con comas y una «y» final. */
const nombrar = (lista: Empresa[]) =>
  unir
    .formatToParts(lista.map((e) => e.id))
    .map(({ type, value }) =>
      type === 'element' ? enlace(`/empresa/${value}/`, empresas.get(value)!.nombre) : value,
    )

const detallaContacto = (e: Empresa) => e.casos.some((c) => /[eoa]/.test(c.letras))

/** Los datos que se pueden juntar de esas empresas, con las que los expusieron. */
const cruzar = (lista: Empresa[]) =>
  cruzables
    .map((dato) => ({
      ...dato,
      con: lista.filter(
        (e) =>
          e.casos.some((c) => c.letras.includes(dato.letra)) &&
          // «Contacto sin detallar» sobra si otra brecha de la empresa ya dice cuáles son.
          (dato.letra !== 'm' || !detallaContacto(e)),
      ),
    }))
    .filter(({ con }) => con.length)

function dibujar(trazado: string) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('aria-hidden', 'true')
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  path.setAttribute('d', trazado)
  svg.append(path)
  return svg
}

/** Los nombres, si son pocos. Si no, cuántas son, y se despliegan al pulsar. */
const listarEmpresas = (con: Empresa[]) => {
  const nombres = unir.format(con.map((e) => e.nombre))
  return con.length > 3
    ? crear(
        'details',
        {},
        crear('summary', {}, t(`${con.length} empresas`, `${con.length} empreses`)),
        nombres,
      )
    : crear('p', {}, nombres)
}

/** Datos ya pintados, para animar solo los que añade cada empresa. */
let pintados: Set<string> | undefined

function pintarCruce(lista: Empresa[]) {
  const cruce = cruzar(lista)
  // Sin datos conocidos, un cero parecería una buena noticia.
  $('cuantos').textContent = cruce.length ? String(cruce.length) : '?'
  $('de-donde').textContent = !cruce.length
    ? t('No se sabe qué datos se expusieron', 'No se sap quines dades es van exposar')
    : (cruce.length === 1 ? t('dato tuyo ', 'dada teva ') : t('datos tuyos ', 'dades teves ')) +
      (lista.length === 1
        ? 'en 1 empresa'
        : t(`al juntar ${lista.length} empresas`, `en combinar les dades de ${lista.length} empreses`))
  $('circulando').replaceChildren(
    ...cruce.map(({ letra, nombre, icono, delicado, ruta, con }) => {
      const nuevo = pintados && !pintados.has(letra)
      return crear(
        'li',
        { className: [delicado && 'delicado', nuevo && 'nuevo'].filter(Boolean).join(' ') },
        dibujar(icono),
        crear('h3', {}, nombre),
        listarEmpresas(con),
        ...(ruta ? [enlace(ruta, t('Qué hacer', 'Què pots fer'))] : []),
      )
    }),
  )
  $('matiz').hidden = !cruce.length
  pintados = new Set(cruce.map(({ letra }) => letra))
  const sinDetalle = lista.filter((e) => e.casos.some((c) => !c.letras))
  $('sin-detalle').replaceChildren(
    t('Faltan detalles de alguna brecha de ', 'Falten detalls d’alguna bretxa de '),
    ...nombrar(sinDetalle),
    '.',
  )
  $('sin-detalle').hidden = !sinDetalle.length || !cruce.length
}

const mias = () => leerMias().flatMap((id) => empresas.get(id) ?? [])

function pintar() {
  const lista = mias().sort((a, b) => a.nombre.localeCompare(b.nombre, lang))
  $('sugeridas').hidden = lista.length > 0
  $('lista').hidden = !lista.length
  $('marcadas').replaceChildren(
    ...lista.map((empresa) => {
      const { id, nombre } = empresa
      const quitar = crear('button', { type: 'button' }, pintarLogo(empresa), nombre)
      quitar.dataset.quitar = id
      quitar.ariaLabel = t('Quitar ', 'Treu ') + nombre
      return crear('li', {}, quitar)
    }),
  )
  pintarCruce(lista)
  $('casos').replaceChildren(
    ...lista
      .flatMap((empresa) => empresa.casos.map((caso) => ({ empresa, caso })))
      .sort((a, b) => b.caso.fecha.localeCompare(a.caso.fecha))
      .map(({ empresa, empresa: { id, nombre }, caso }) =>
        crear(
          'li',
          {},
          pintarLogo(empresa),
          crear(
            'div',
            { className: 'caso' },
            crear('h3', {}, enlace(`/brecha/${id}-${caso.fecha}/`, nombre)),
            crear('p', {}, caso.resumen),
            crear('p', { className: 'pie' }, avisoDel(caso.fecha, ca) + fecha(caso.fecha, true, ca)),
          ),
          crear(
            'p',
            { className: 'valor' },
            crear(
              'span',
              { className: 'risk level' + caso.riesgo },
              t('Riesgo ', 'Risc ') + nivel(riesgos[caso.riesgo], ca).toLowerCase(),
            ),
          ),
        ),
      ),
  )
  $('preguntas').replaceChildren(
    ...lista.map((e) => crear('li', {}, enlace(`/empresa/${e.id}/#preguntar`, pintarLogo(e), e.nombre))),
  )
}

/** Encaja con el nombre o el identificador si contiene lo escrito tal cual o todas sus palabras. */
function coincide(texto: string) {
  const buscado = limpiar(texto)
  const encaja = contiene(palabras(texto))
  return (e: Empresa) => e.texto.includes(buscado) || e.id.includes(buscado) || encaja(e.texto)
}

/** Primero las que empiezan por lo escrito y después las que lo contienen. */
function encontrar(texto: string) {
  const buscado = limpiar(texto)
  if (!buscado) return []
  const guardadas = new Set(leerMias())
  const libres = catalogo.filter((e) => !guardadas.has(e.id))
  const empieza = (e: Empresa) =>
    e.texto.startsWith(buscado) ? 0 : e.texto.includes(' ' + buscado) ? 1 : 2
  return libres
    .filter(coincide(texto))
    .sort((a, b) => empieza(a) - empieza(b) || a.nombre.localeCompare(b.nombre, lang))
}

function buscar() {
  if (!empresas.size) return
  const texto = campo.value.trim()
  const encontradas = encontrar(texto)
  let aviso = ''
  let lista = encontradas.slice(0, maximo)
  if (texto && !encontradas.length) {
    const ya = mias().find(coincide(texto))
    if (ya) aviso = t(`${ya.nombre} ya está en tu lista.`, `${ya.nombre} ja és a la teva llista.`)
    else {
      lista = parecidos(texto, catalogo)
      aviso = lista.length
        ? t(
            `No tenemos ninguna brecha de «${texto}». ¿Es una de estas?`,
            `No tenim cap bretxa de «${texto}». És una d’aquestes?`,
          )
        : t(
            `No tenemos ninguna brecha de «${texto}». Puede que no conste o que nos falte.`,
            `No tenim cap bretxa de «${texto}». Pot ser que no consti o que ens falti.`,
          )
    }
  } else if (encontradas.length > maximo)
    aviso = t(
      `Mostramos ${maximo} de ${encontradas.length}. Escribe más para acotar.`,
      `Mostrem ${maximo} de ${encontradas.length}. Escriu més per acotar la cerca.`,
    )
  resultados.replaceChildren(
    ...lista.map((empresa) => {
      const { id, nombre } = empresa
      const boton = crear('button', { type: 'button' }, pintarLogo(empresa), nombre)
      boton.dataset.anadir = id
      boton.ariaLabel = t('Añadir ', 'Afegeix ') + nombre
      return crear('li', {}, boton)
    }),
  )
  estado.textContent = aviso
}

const sinGuardar = t(
  'Tu navegador no permite guardar la lista. Revisa si estás en modo privado.',
  'El navegador no permet desar la llista. Comprova si estàs en mode privat.',
)

function anadir(id: string) {
  const ids = leerMias()
  const antes = cruzar(mias()).length
  const guardado = ids.includes(id) || guardarMias([...ids, id])
  campo.value = ''
  resultados.replaceChildren()
  pintar()
  const nuevos = cruzar(mias()).length - antes
  const suma = nuevos > 0 ? ` +${nuevos} ${nuevos === 1 ? t('dato', 'dada') : t('datos', 'dades')}.` : ''
  estado.textContent = guardado
    ? t(
        `${empresas.get(id)!.nombre} está en tu lista.${suma}`,
        `${empresas.get(id)!.nombre} és a la teva llista.${suma}`,
      )
    : sinGuardar
  campo.focus()
}

function quitar(id: string) {
  guardarMias(leerMias().filter((i) => i !== id))
  pintar()
  estado.textContent = t(
    `Hemos quitado ${empresas.get(id)!.nombre}.`,
    `Hem tret ${empresas.get(id)!.nombre}.`,
  )
  // El botón pulsado ya no existe: el foco pasa al título de la lista o al buscador.
  if ($('lista').hidden) campo.focus()
  else $('tuyas').focus()
}

$('mias').addEventListener('click', (evento) => {
  const boton = (evento.target as Element).closest('button')
  if (boton?.dataset.anadir) anadir(boton.dataset.anadir)
  else if (boton?.dataset.quitar) quitar(boton.dataset.quitar)
})
$('anadir').addEventListener('submit', (evento) => {
  evento.preventDefault()
  const [primera] = encontrar(campo.value)
  if (primera) anadir(primera.id)
})
campo.addEventListener('input', buscar)
$('vaciar').addEventListener('click', () => {
  if (!confirm(t('¿Borrar la lista de este navegador?', 'Vols esborrar la llista d’aquest navegador?')))
    return
  guardarMias([])
  pintar()
  estado.textContent = t('Hemos borrado la lista.', 'Hem esborrat la llista.')
  campo.focus()
})

async function cargar() {
  const res = await fetch(rutaLocal(`/datos/registro.json?v=${import.meta.env.BRECHAS_BUILD}`))
  if (!res.ok) throw new Error('Registro no disponible')
  const { e, b }: RegistroCliente = await res.json()
  const lista = e.map(([id, nombre], i): Empresa => ({
    id,
    nombre,
    texto: limpiar(nombre),
    logo: posicion(i, e.length),
    casos: [],
  }))
  for (const [i, dia, riesgo, resumen, , , letras] of b)
    lista[i].casos.push({ fecha: dia, riesgo, resumen, letras })
  catalogo = lista
  empresas = new Map(lista.map((empresa) => [empresa.id, empresa]))
  pintar()
  if (campo.value) buscar()
  addEventListener('storage', pintar)
  addEventListener('pageshow', pintar)
}

$('mias').hidden = false
cargar().catch(() => {
  estado.textContent = t(
    'No hemos podido cargar el registro. Recarga la página para intentarlo otra vez.',
    'No hem pogut carregar el registre. Torna a carregar la pàgina per provar-ho de nou.',
  )
})
