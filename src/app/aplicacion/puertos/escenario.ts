import { ClaveCategoria } from '../../dominio/categorias';
import { Ritmo } from '../ritmo';

export type Encuadre = 'portada' | 'ficha' | 'elegir' | 'pregunta';

/** Lo que el juego necesita del tablero 3D, sin saber que detrás está Three.js. */
export interface Escenario {
  readonly ritmo: Ritmo;
  /** Decora cada sector según las preguntas que contiene. */
  monta(contenidos: readonly ClaveCategoria[]): void;
  creaFichas(colores: readonly number[]): void;
  quesitos(ficha: number, sectores: readonly number[]): void;
  /** Reparte las fichas por sus casillas, con la activa en el centro de la suya. */
  coloca(casillas: readonly number[], activa: number, alInstante: boolean): void;
  salta(ficha: number, casilla: number): Promise<void>;
  sigue(ficha: number | null): void;
  encuadra(modo: Encuadre, pasos?: number): void;
  centraCamara(): void;
  mapa(ver: boolean): void;
  muestraDado(ver: boolean): void;
  tira(ficha: number, valor: number): Promise<void>;
  destinos(casillas: readonly number[]): void;
  realza(casilla: number | null): void;
  alTocar(f: (casilla: number) => void): void;
  confeti(ficha: number): void;
}
