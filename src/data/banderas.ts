// Dibujadas a 18 × 12 píxeles y simplificadas a ese tamaño, por eso no llevan viewBox.
export type Trazo = [color: string, d: string]
const fondo = 'M0 0h18v12H0z'

// Cada franja sigue un píxel por debajo de la siguiente para que no quede una línea entre ambas. Si llegara
// hasta el final, su color asomaría en las esquinas redondeadas.
const franjas = (total: number, colores: string[], trazo: (desde: number, hasta: number) => string) =>
  colores.map((color, i): Trazo => {
    const ancho = total / colores.length
    return [color, trazo(i * ancho, Math.min(total, (i + 1) * ancho + 1))]
  })
const filas = (...colores: string[]) =>
  franjas(12, colores, (desde, hasta) => `M0 ${desde}h18V${hasta}H0z`)
const columnas = (...colores: string[]) =>
  franjas(18, colores, (desde, hasta) => `M${desde} 0H${hasta}v12H${desde}z`)
const cruz = (color: string, brazos: string): Trazo[] => [
  [color, fondo],
  [brazos, 'M0 5h5V0h2v5h11v2H7v5H5V7H0z'],
]

export const banderas: Record<string, Trazo[]> = {
  Alemania: filas('#000', '#d00', '#fc0'),
  Argentina: [
    ...filas('#74acdf', '#fff', '#74acdf'),
    [
      '#f6b40e',
      'M9 4.2L9.4 5L10.3 4.7L10 5.6L10.8 6L10 6.4L10.3 7.3L9.4 7L9 7.8L8.6 7L7.7 7.3L8 6.4L7.2 6L8 5.6L7.7 4.7L8.6 5z',
    ],
  ],
  Austria: filas('#c8102e', '#fff', '#c8102e'),
  Bélgica: columnas('#000', '#fd2', '#e34'),
  Bolivia: filas('#d52b1e', '#f9e300', '#007934'),
  Bulgaria: filas('#fff', '#096', '#d21'),
  Chile: [
    ['#fff', 'M5 0h13v7H5z'],
    ['#0039a6', 'M0 0h6v7H0z'],
    ['#fff', 'M3 1L3.4 2.4L4.9 2.4L3.7 3.2L4.2 4.6L3 3.8L1.8 4.6L2.3 3.2L1.1 2.4L2.6 2.4z'],
    ['#d52b1e', 'M0 6h18v6H0z'],
  ],
  Chipre: [
    ['#fff', fondo],
    ['#d57800', 'M4 6l2-.4.8-1.1 1.7.5 2.2-.4L14 2.5l-2.4 2.6.2 1-2.3 1.1L7 8l-2-.4z'],
    ['#4e5b31', 'M5 8.5q4 2 8 0-4 4-8 0z'],
  ],
  Colombia: [
    ['#fcd116', 'M0 0h18V7H0z'],
    ['#003893', 'M0 6h18V10H0z'],
    ['#ce1126', 'M0 9h18V12H0z'],
  ],
  Croacia: [
    ...filas('#f00', '#fff', '#119'),
    ['#fff', 'M7 3h4v4L9 9 7 7z'],
    [
      '#f00',
      'M7 3h1v1H7zM9 3h1v1H9zM8 4h1v1H8zM10 4h1v1h-1zM7 5h1v1H7zM9 5h1v1H9zM8 6h1v1H8zM10 6h1v1h-1z',
    ],
  ],
  Dinamarca: cruz('#c8102e', '#fff'),
  Ecuador: [
    ['#ffdd00', 'M0 0h18V7H0z'],
    ['#034ea2', 'M0 6h18V10H0z'],
    ['#ed1c24', 'M0 9h18V12H0z'],
    ['#493526', 'M5.5 3q2-.7 3.5.5Q10.5 2.3 12.5 3L10 4.5H8z'],
    ['#f6b40e', 'M6.5 4h5v2.5Q11.5 9 9 9.5 6.5 9 6.5 6.5z'],
    ['#75c5ed', 'M9 4a1.6 2.3 0 1 0 0 4.6A1.6 2.3 0 1 0 9 4z'],
    ['#287346', 'M7.4 6.5 8.5 5.4l2 1.6Q9 10 7.4 6.5z'],
  ],
  Eslovaquia: [
    ...filas('#fff', '#05a', '#e12'),
    ['#fff', 'M2 2h7v5q0 3-3.5 4Q2 10 2 7z'],
    ['#e12', 'M3 3h5v4q0 2-2.5 3Q3 9 3 7z'],
    ['#fff', 'M5 3.5h1v1h1v1H6v1h1.5v1H6V9H5V7.5H3.5v-1H5v-1H4v-1h1z'],
  ],
  Eslovenia: [
    ...filas('#fff', '#05a', '#e12'),
    ['#e12', 'M3 2h5v3q0 2-2.5 3Q3 7 3 5z'],
    ['#05a', 'M3.5 2h4v3q0 1.7-2 2.5-2-.8-2-2.5z'],
    ['#fff', 'M3.7 5.8l1.8-2.3 1.8 2.3q-.5 1-1.8 1.7-1.3-.7-1.8-1.7z'],
  ],
  Estonia: filas('#07c', '#000', '#fff'),
  Finlandia: cruz('#fff', '#038'),
  Francia: columnas('#025', '#fff', '#e23'),
  Grecia: [
    ['#15a', fondo],
    [
      '#fff',
      'M6.7 1.3H18v1.4H6.7zM6.7 4H18v1.3H6.7zM0 6.7h18V8H0zM0 9.3h18v1.4H0zM2.7 0H4v2.7h2.7V4H4v2.7H2.7V4H0V2.7h2.7z',
    ],
  ],
  Guatemala: [
    ...columnas('#4997d0', '#fff', '#4997d0'),
    ['#48734c', 'M7.5 5q0 2 1.5 2.7Q10.5 7 10.5 5L10 5.2q0 1.3-1 1.7-1-.4-1-1.7z'],
    ['#ba965d', 'M8.6 5.1h.8v1.4h-.8z'],
  ],
  Honduras: [
    ...filas('#00bce4', '#fff', '#00bce4'),
    [
      '#00bce4',
      'M6.2 4.6h.9v.9h-.9zM10.9 4.6h.9v.9h-.9zM8.55 5.55h.9v.9h-.9zM6.2 6.5h.9v.9h-.9zM10.9 6.5h.9v.9h-.9z',
    ],
  ],
  Hungría: filas('#c23', '#fff', '#475'),
  Irlanda: columnas('#196', '#fff', '#f83'),
  Italia: columnas('#094', '#fff', '#c23'),
  Letonia: [
    ['#923', fondo],
    ['#fff', 'M0 5h18v2H0z'],
  ],
  Lituania: filas('#fb1', '#064', '#c22'),
  Luxemburgo: filas('#e34', '#fff', '#0ae'),
  Malta: [...columnas('#fff', '#c12'), ['#999', 'M3 1h1v1h1v1H4v1H3V3H2V2h1z']],
  México: [
    ...columnas('#064', '#fff', '#c12'),
    ['#8a5a2b', 'M9 3.6q2 .5 1.7 2.6L9.6 7.6 7.6 6.8 8 4.9z'],
    ['#3a8a4a', 'M6.9 7q2.1 2.6 4.2 0l.4.7q-2.5 2.8-5 0z'],
  ],
  'Países Bajos': filas('#a12', '#fff', '#248'),
  Panamá: [
    ['#fff', fondo],
    ['#da121a', 'M9 0h9v6H9z'],
    ['#072357', 'M0 6h9v6H0z'],
    ['#072357', 'M4.5 1L5 2.5L6.6 2.5L5.4 3.5L5.8 5L4.5 4.1L3.2 5L3.6 3.5L2.4 2.5L4 2.5z'],
    ['#da121a', 'M13.5 7L14 8.5L15.6 8.5L14.4 9.5L14.8 11L13.5 10.1L12.2 11L12.6 9.5L11.4 8.5L13 8.5z'],
  ],
  Perú: columnas('#d91023', '#fff', '#d91023'),
  Polonia: filas('#fff', '#d13'),
  Portugal: [
    ['#d11', 'M6 0h12v12H6z'],
    ['#063', 'M0 0h7v12H0z'],
    ['#fd0', 'M7 3.5a2.5 2.5 0 0 1 0 5 2.5 2.5 0 0 1 0-5z'],
    ['#d11', 'M5.5 4.5h3v2q0 1-1.5 1.5-1.5-.5-1.5-1.5z'],
    ['#fff', 'M6.3 5.2h1.4v1.3l-.7.6-.7-.6z'],
  ],
  Uruguay: [
    ['#fff', fondo],
    ['#0038a8', 'M7 1.33h11v1.34H7zM7 4h11v1.33H7zM0 6.67h18V8H0zM0 9.33h18v1.34H0z'],
    [
      '#fcb813',
      'M3.5.9l.6 1.2 1.3-.4-.4 1.3 1.2.6-1.2.6.4 1.3-1.3-.4-.6 1.2-.6-1.2-1.3.4L2 4.2.8 3.6 2 3l-.4-1.3 1.3.4z',
    ],
  ],
  'Reino Unido': [
    ['#012169', fondo],
    ['#fff', 'M0 0h3.4L18 9.7V12h-3.4L0 2.3zM18 0h-3.4L0 9.7V12h3.4L18 2.3z'],
    ['#c8102e', 'M0 0 9 6H7.2L0 1.2zM18 0v1.2L9 7.2V6zM18 12 9 6h1.8l7.2 4.8zM0 12v-1.2L9 4.8V6z'],
    ['#fff', 'M0 4h6.8V0h4.4v4H18v4h-6.8v4H6.8V8H0z'],
    ['#c8102e', 'M0 4.8h7.6V0h2.8v4.8H18v2.4h-7.6V12H7.6V7.2H0z'],
  ],
  'República Checa': [...filas('#fff', '#d12'), ['#148', 'M0 0l9 6-9 6z']],
  'República Dominicana': [
    ['#fff', fondo],
    ['#002d62', 'M0 0h8v5H0zM10 7h8v5h-8z'],
    ['#ce1126', 'M10 0h8v5h-8zM0 7h8v5H0z'],
    ['#287346', 'M8.1 5.1h1.8v1.5L9 7.2l-.9-.6z'],
  ],
  Rumanía: columnas('#028', '#fd1', '#c12'),
  Suecia: cruz('#06a', '#fc0'),
  Suiza: [
    ['#d52b1e', fondo],
    ['#fff', 'M8 2h2v3h3v2h-3v3H8V7H5V5h3z'],
  ],
}
