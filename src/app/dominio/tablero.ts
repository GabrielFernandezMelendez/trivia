export type TipoCasilla = 'centro' | 'normal' | 'sede' | 'dado';

export interface Casilla {
  readonly id: number;
  /** Posición en planta: distancia al centro y ángulo en radianes. */
  readonly radio: number;
  readonly angulo: number;
  readonly tipo: TipoCasilla;
  /** Sector (0-5) o null en el centro y en «tira otra vez». */
  readonly sector: number | null;
  readonly vecinas: readonly number[];
}

export const RADIO_ANILLO = 26;
const POR_SECTOR = 7;
const EN_RADIO = 5;

/** Rueda clásica: 1 centro + 6 radios de 5 + anillo de 42 = 73 casillas. */
function construye(): readonly Casilla[] {
  const casillas: (Casilla & { vecinas: number[] })[] = [];
  const crea = (radio: number, angulo: number, tipo: TipoCasilla, sector: number | null) => {
    casillas.push({ id: casillas.length, radio, angulo, tipo, sector, vecinas: [] });
    return casillas.length - 1;
  };
  const une = (a: number, b: number) => {
    casillas[a].vecinas.push(b);
    casillas[b].vecinas.push(a);
  };

  const centro = crea(0, 0, 'centro', null);
  const anillo: number[] = [];
  const total = POR_SECTOR * 6;
  for (let i = 0; i < total; i++) {
    const sector = Math.floor(i / POR_SECTOR);
    const k = i % POR_SECTOR;
    const angulo = (i / total) * Math.PI * 2;
    if (k === 0) anillo.push(crea(RADIO_ANILLO, angulo, 'sede', sector));
    else if (k === 2 || k === 5) anillo.push(crea(RADIO_ANILLO, angulo, 'dado', null));
    else {
      // Entre dos sedes salen las otras cuatro categorías, una vez cada una.
      const salto = { 1: 2, 3: 3, 4: 4, 6: 5 }[k as 1 | 3 | 4 | 6];
      anillo.push(crea(RADIO_ANILLO, angulo, 'normal', (sector + salto) % 6));
    }
  }
  anillo.forEach((id, i) => une(id, anillo[(i + 1) % total]));

  for (let s = 0; s < 6; s++) {
    let anterior = centro;
    for (let j = 0; j < EN_RADIO; j++) {
      const id = crea(8.4 + j * 3.5, (s / 6) * Math.PI * 2, 'normal', (s + j + 1) % 6);
      une(anterior, id);
      anterior = id;
    }
    une(anterior, anillo[s * POR_SECTOR]);
  }
  return casillas;
}

export const TABLERO = construye();
export const CENTRO = 0;

export interface Destino {
  readonly casilla: number;
  readonly camino: readonly number[];
}

/** Casillas a las que se llega con exactamente `pasos`, sin dar media vuelta. */
export function destinos(desde: number, pasos: number): Destino[] {
  const vistos = new Map<number, number[]>();
  const anda = (n: number, anterior: number, quedan: number, camino: number[]) => {
    if (quedan === 0) {
      if (!vistos.has(n)) vistos.set(n, camino);
      return;
    }
    for (const v of TABLERO[n].vecinas) if (v !== anterior) anda(v, n, quedan - 1, [...camino, v]);
  };
  anda(desde, -1, pasos, []);
  vistos.delete(desde);
  return [...vistos].map(([casilla, camino]) => ({ casilla, camino }));
}

export function distancia(a: number, b: number): number {
  const [p, q] = [TABLERO[a], TABLERO[b]];
  return Math.hypot(
    p.radio * Math.cos(p.angulo) - q.radio * Math.cos(q.angulo),
    p.radio * Math.sin(p.angulo) - q.radio * Math.sin(q.angulo),
  );
}
