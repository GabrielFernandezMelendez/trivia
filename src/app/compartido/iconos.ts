import { ClaveCategoria } from '../dominio/categorias';

export type Icono = ClaveCategoria | 'dado' | 'centro';

/** Trazos de 24 × 24, comunes a la interfaz (SVG) y a las casillas 3D (canvas). */
export const ICONOS: Readonly<Record<Icono, string>> = {
  geo: 'M12 3a9 9 0 100 18a9 9 0 000-18M3 12h18M12 3c-6 5-6 13 0 18M12 3c6 5 6 13 0 18',
  esp: 'M4 10h16v10H4zM4 10l-1-4 15-3 1 4zM8 5.2l2 3.6M13 4.2l2 3.6',
  his: 'M3 9l9-6 9 6zM5 9v9M10 9v9M14 9v9M19 9v9M3 20h18',
  art: 'M12 3a9 9 0 100 18c2 0 2-2 1-3s0-3 2-3h3c2 0 3-1 3-3 0-5-4-9-9-9zM8 9h.01M12 7h.01M16 9h.01M7 13h.01',
  tut: 'M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5M22 9v6',
  cie: 'M9 3h6M10 3v6L4 19c-1 2 0 2 1 2h14c1 0 2 0 1-2L14 9V3M7 15h10',
  dep: 'M12 3a9 9 0 100 18a9 9 0 000-18M12 8l4 3-1.5 4.5h-5L8 11zM12 3v5M16 11l4.5-1.5M14.5 15.5l2.5 4M9.5 15.5l-2.5 4M8 11L3.5 9.5',
  dado: 'M5 4h14a1 1 0 011 1v14a1 1 0 01-1 1H5a1 1 0 01-1-1V5a1 1 0 011-1zM9 9h.01M15 9h.01M9 15h.01M15 15h.01M12 12h.01',
  centro: 'M12 3a9 9 0 100 18a9 9 0 000-18M12 12V3M12 12l7.8 4.5M12 12l-7.8 4.5',
};
