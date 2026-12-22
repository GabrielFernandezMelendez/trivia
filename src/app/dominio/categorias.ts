export type ClaveBase = 'geo' | 'esp' | 'his' | 'art' | 'cie' | 'dep';
export type ClaveCategoria = ClaveBase | 'tut';

export interface Categoria {
  readonly nombre: string;
  readonly color: string;
  readonly tinta: string;
}

/** Orden de los sectores alrededor del tablero. El índice (0-5) identifica cada quesito. */
export const BASES: readonly ClaveBase[] = ['geo', 'esp', 'his', 'art', 'cie', 'dep'];

/** Colores clásicos de los quesitos. No cambian aunque cambie el contenido del sector. */
export const CATEGORIAS: Readonly<Record<ClaveBase, Categoria>> = {
  geo: { nombre: 'Geografía', color: '#1f86dc', tinta: '#fff' },
  esp: { nombre: 'Espectáculos', color: '#ee4f97', tinta: '#fff' },
  his: { nombre: 'Historia', color: '#f7c51e', tinta: '#1d2440' },
  art: { nombre: 'Arte y literatura', color: '#8a4cc4', tinta: '#fff' },
  cie: { nombre: 'Ciencias', color: '#2fa548', tinta: '#fff' },
  dep: { nombre: 'Deportes', color: '#f47d20', tinta: '#fff' },
};

/** Qué preguntas salen en un sector: las suyas o, si es el sustituido, las del curso de tutor. */
export function contenido(sector: number, cambia: ClaveBase): ClaveCategoria {
  return BASES[sector] === cambia ? 'tut' : BASES[sector];
}

export function nombreSector(sector: number, cambia: ClaveBase): string {
  return BASES[sector] === cambia ? 'Tutor e-learning' : CATEGORIAS[BASES[sector]].nombre;
}

export const colorSector = (sector: number): Categoria => CATEGORIAS[BASES[sector]];
