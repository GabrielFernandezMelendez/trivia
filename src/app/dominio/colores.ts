export interface ColorFicha {
  readonly nombre: string;
  readonly color: string;
  readonly tinta: string;
}

/** Catorce colores de ficha, uno por jugador posible. */
export const COLORES: readonly ColorFicha[] = [
  { nombre: 'Rojo', color: '#e02b2b', tinta: '#fff' },
  { nombre: 'Azul marino', color: '#1d3a9e', tinta: '#fff' },
  { nombre: 'Celeste', color: '#4fc3f7', tinta: '#1d2440' },
  { nombre: 'Verde botella', color: '#0f6b46', tinta: '#fff' },
  { nombre: 'Lima', color: '#b4e01f', tinta: '#1d2440' },
  { nombre: 'Amarillo', color: '#ffd92e', tinta: '#1d2440' },
  { nombre: 'Naranja', color: '#ff7a1a', tinta: '#1d2440' },
  { nombre: 'Marrón', color: '#7a4424', tinta: '#fff' },
  { nombre: 'Rosa', color: '#ff9bcf', tinta: '#1d2440' },
  { nombre: 'Magenta', color: '#c4107a', tinta: '#fff' },
  { nombre: 'Violeta', color: '#7c3aed', tinta: '#fff' },
  { nombre: 'Turquesa', color: '#12b5a6', tinta: '#1d2440' },
  { nombre: 'Blanco', color: '#f7f7f2', tinta: '#1d2440' },
  { nombre: 'Negro', color: '#23232b', tinta: '#fff' },
];

export const MIN_JUGADORES = 2;
export const MAX_JUGADORES = COLORES.length;
