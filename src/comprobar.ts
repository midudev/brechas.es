// Comprueba un correo con /api/comprobar. El correo viaja en el cuerpo y no se guarda en el navegador.
import type { Comprobacion, Fuente } from './data/comprobar'
import { normalizarCorreo } from './data/comprobar'
import { fecha } from './data/registro'

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T
const formulario = $<HTMLFormElement>('comprobar')
const campo = $<HTMLInputElement>('correo')
const boton = formulario.querySelector('button')!
const estado = $('estado')
const limpio = $('limpio')
const encontrado = $('encontrado')
const paises = new Intl.DisplayNames('es', { type: 'region' })

const errores: Record<number, string> = {
  400: 'Escribe un correo completo, como nombre@ejemplo.es.',
  429: 'Has hecho muchas comprobaciones seguidas. Espera un minuto y vuelve a intentarlo.',
  503: 'El buscador no está disponible ahora. Inténtalo más tarde.',
}

function crear<K extends keyof HTMLElementTagNameMap>(
  etiqueta: K,
  propiedades: Partial<HTMLElementTagNameMap[K]> = {},
  ...hijos: (Node | string)[]
) {
  const elemento = Object.assign(document.createElement(etiqueta), propiedades)
  elemento.append(...hijos)
  return elemento
}

const pais = (codigo: string) => {
  try {
    return paises.of(codigo) ?? codigo
  } catch {
    return codigo
  }
}

function fila({ titulo, web, fecha: dia, pais: codigo, grupo }: Fuente) {
  const detalles = [web, codigo && pais(codigo), grupo && 'Publicada por ' + grupo].filter(Boolean)
  return crear(
    'li',
    {},
    crear('span', { className: 'punto', ariaHidden: 'true' }),
    crear(
      'div',
      { className: 'caso' },
      crear('h3', {}, titulo),
      ...(detalles.length ? [crear('p', { className: 'matiz' }, detalles.join(' · '))] : []),
    ),
    crear('p', { className: 'valor' }, dia ? crear('time', { dateTime: dia }, fecha(dia, true)) : ''),
  )
}

function pintar(correo: string, { fuentes, total }: Comprobacion) {
  limpio.hidden = total > 0
  encontrado.hidden = total === 0
  if (!total) {
    $('limpio-correo').textContent = correo
    limpio.focus()
    return
  }
  $('encontrado-titulo').textContent =
    total === 1 ? 'Aparece en 1 filtración' : `Aparece en ${total.toLocaleString('es-ES')} filtraciones`
  $('fuentes').replaceChildren(...fuentes.map(fila))
  const mas = $('mas')
  mas.hidden = total <= fuentes.length
  mas.textContent = `Se muestran las primeras ${fuentes.length} de ${total.toLocaleString('es-ES')}.`
  encontrado.focus()
}

const actualizar = () => {
  boton.disabled = !normalizarCorreo(campo.value) || boton.ariaBusy === 'true'
}
campo.addEventListener('input', () => {
  estado.textContent = ''
  actualizar()
})

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault()
  const correo = normalizarCorreo(campo.value)
  if (!correo || boton.ariaBusy === 'true') return
  boton.ariaBusy = 'true'
  actualizar()
  estado.textContent = 'Buscando en las filtraciones…'
  try {
    const respuesta = await fetch('/api/comprobar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ correo }),
      cache: 'no-store',
    })
    if (!respuesta.ok) {
      estado.textContent = errores[respuesta.status] ?? errores[503]
      return
    }
    estado.textContent = ''
    pintar(correo, await respuesta.json())
  } catch {
    estado.textContent = 'No hemos podido conectar. Comprueba tu conexión y vuelve a intentarlo.'
  } finally {
    boton.ariaBusy = null
    actualizar()
  }
})
actualizar()
