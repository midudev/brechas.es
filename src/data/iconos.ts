export const icons = {
  mail: 'M3 5h18v14H3z M3 6l9 7 9-7',
  asistente:
    'M5.5 4.5h13a2 2 0 0 1 2 2v8.5a2 2 0 0 1-2 2H11.5L7.5 20.5V17h-2a2 2 0 0 1-2-2V6.5a2 2 0 0 1 2-2Z',
  marcador: 'M6.5 20.5v-15a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v15l-5.5-4Z',
  calendar: 'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM3 10h18M8 3v4m8-4v4',
  risk: 'M12 3 3.5 6v5c0 5 4 9 8.5 10 4.5-1 8.5-5 8.5-10V6L12 3ZM12 8.5v4m0 3h.01',
  sector: 'M4 8h16v11H4ZM9 8V5h6v3M4 13h16',
  dato: 'M5 4h14v16H5ZM8 8h8M8 12h8M8 16h5',
  sliders:
    'M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z',
  pendiente:
    'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18ZM9.4 9.6a2.7 2.7 0 1 1 3.9 2.4c-.9.4-1.3 1-1.3 1.8M12 16.8h.01',
  ibex: 'M3 17l6-6 4 4 8-8M15 7h6v6',
  publica: 'M3.5 9.5 12 4l8.5 5.5ZM3.5 20h17M6 9.5V17m4-7.5V17m4-7.5V17m4-7.5V17',
  factura: 'M18.5 6.5a7.5 7.5 0 1 0 0 11M3.5 10.3h10m-10 3.4h10',
  participada: 'M20.5 15A9 9 0 1 1 9 3.5M12.5 3a8.5 8.5 0 0 1 8.5 8.5h-8.5Z',
  menu: 'M4 8h16M4 16h16',
  cerrar: 'M6 6l12 12M18 6 6 18',
  candado:
    'M6.5 11h11a2 2 0 0 1 2 2v5.5a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2V13a2 2 0 0 1 2-2ZM8 11V7.5a4 4 0 0 1 7.6-1.7',
  edificio: 'M5 20.5v-15a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v15M14 10h3a2 2 0 0 1 2 2v8.5M3 20.5h18',
  institucion: 'M3.5 20.5h17M5.5 20.5v-6h13v6M7.5 14.5a4.5 4.5 0 0 1 9 0M12 10V3.5M12 20.5V18',
  cifras: 'M19.8 14.5A8.5 8.5 0 1 1 9.5 4.2',
  fallo:
    'M8 9.5h8v5.5a4 4 0 0 1-8 0ZM9.2 9.5a2.8 2.8 0 0 1 5.6 0M8 12H4m16 0h-4M8.2 16 5 18.5m10.8-2.5 3.2 2.5M8.5 9 5.5 6.5m10 2.5 3-2.5',
  salvavidas:
    'M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17ZM12 8.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7Z',
  megafono: 'M16 4.5v15l-8-4H5.5A1.5 1.5 0 0 1 4 14v-4a1.5 1.5 0 0 1 1.5-1.5H8ZM8 15.5l1 5h2.5',
  escudo: 'M12 3 3.5 6v5c0 5 4 9 8.5 10 4.5-1 8.5-5 8.5-10V6L12 3Z',
  sobre: 'M5 5.5h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Z',
  sol: 'M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8ZM12 2.5v2m0 15v2M2.5 12h2m15 0h2M5.3 5.3l1.4 1.4m10.6 10.6 1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4',
  luna: 'M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z',
  instalar: 'M12 4v11M7.5 10.5 12 15l4.5-4.5M4.5 19.5h15',
  codigo: 'M8 7l-5 5 5 5M16 7l5 5-5 5',
  telegram: 'M20.5 4.5 3.5 11l5.5 2.3 1.5 5.7 3-3.2 4 3.2Z',
  rss: 'M5 4.5A14.5 14.5 0 0 1 19.5 19M5 10.5a8.5 8.5 0 0 1 8.5 8.5',
} as const

export type SvgIconName = keyof typeof icons

/** Detalle de los iconos del menú, en otro color. Se dibuja sobre el trazo principal. */
export const acentos: Partial<Record<SvgIconName, string>> = {
  candado: 'M12 14.5V17',
  edificio: 'M8.2 8h2.6m-2.6 4h2.6m-2.6 4h2.6',
  institucion: 'M12 3.5h4.8l-1.4 1.8 1.4 1.8H12',
  cifras: 'M13.5 3.5a7.5 7.5 0 0 1 7 7h-7Z',
  fallo: 'M12 12v4.5',
  salvavidas: 'M6 6l3.5 3.5m5 5L18 18m0-12-3.5 3.5m-5 5L6 18',
  asistente:
    'M12 7.3c.4 2.2 1.2 3 3.4 3.4-2.2.4-3 1.2-3.4 3.4-.4-2.2-1.2-3-3.4-3.4 2.2-.4 3-1.2 3.4-3.4Z',
  marcador: 'M9.8 8.5h4.4',
  megafono: 'M19 9.3a4 4 0 0 1 0 5.4',
  escudo: 'M8.4 11.8l2.6 2.6 4.6-5',
  sobre: 'M3.8 7.2 12 13l8.2-5.8',
  codigo: 'M13.8 5l-3.6 14',
  telegram: 'M9 13.3l7-5.3-5 6',
  rss: 'M6.4 16.2a1.4 1.4 0 1 1 0 2.8 1.4 1.4 0 0 1 0-2.8Z',
}
export type CssIconName = 'arrow' | 'back' | 'down' | 'up' | 'chart' | 'chevron' | 'close'
export type IconName = SvgIconName | CssIconName

/** Iconos geométricos dibujados en CSS puro (sin nodos SVG). */
export const iconosCss = new Set<string>(['arrow', 'back', 'down', 'up', 'chart', 'chevron', 'close'])

/** Iconos repetidos en las listas que se definen una sola vez en un sprite SVG. */
export const iconosLista: SvgIconName[] = ['pendiente', 'ibex', 'publica', 'factura', 'participada']

export const trazosHuella: readonly { d: string; amarillo?: boolean }[] = [
  { d: 'M7 36v-3a29 29 0 0 1 11-22.7M24 6.6A29 29 0 0 1 65 33v5' },
  { d: 'M7.5 51c4.3-6.1 5.3-11.4 5.3-18a23.2 23.2 0 1 1 46.4 0c0 8.7.7 12.4 3.2 18' },
  { d: 'M11 56.5c5.4-7.1 7.6-14.9 7.6-23.5a17.4 17.4 0 1 1 34.8 0v5M54 45c.7 4.7 2.4 9.1 5 13' },
  {
    d: 'M15.2 61a46 46 0 0 0 8.6-20.5M24.4 33a11.6 11.6 0 1 1 23.2 0c0 12.3 1.7 21.3 7 30',
    amarillo: true,
  },
  { d: 'M20 65c7.2-10.4 10.2-20.6 10.2-32a5.8 5.8 0 1 1 11.6 0c0 13.7 1.9 24.7 8.1 34', amarillo: true },
  { d: 'M34 48c1.4-5.3 2-10 2-15', amarillo: true },
  { d: 'M25 68c3-4.3 5.2-8.6 6.9-13.4M30.6 70.5c2.8-4.6 4.7-9 6.3-14.5 1.4 5.1 3.9 10.6 7 14' },
]
