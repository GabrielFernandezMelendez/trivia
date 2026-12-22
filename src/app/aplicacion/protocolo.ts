import { COLORES } from '../dominio/colores';
import { Accion, Reglas, VistaPartida } from '../dominio/partida';

export const LARGO_NOMBRE = 14;
export const LARGO_CODIGO = 5;
/** Sin vocales ni caracteres que se confunden (0/O, 1/I): se dicta bien y no forma palabras. */
const LETRAS = 'BCDFGHJKLMNPQRSTVWXZ23456789';

export function creaCodigo(azar: () => number): string {
  return Array.from(
    { length: LARGO_CODIGO },
    () => LETRAS[Math.floor(azar() * LETRAS.length)],
  ).join('');
}

/** Normaliza lo que se teclea o llega por enlace; null si no puede ser un código. */
export function leeCodigo(texto: string): string | null {
  const c = texto.toUpperCase().replace(/[\s-]/g, '');
  return c.length === LARGO_CODIGO && [...c].every((l) => LETRAS.includes(l)) ? c : null;
}

export const limpiaNombre = (nombre: string): string =>
  nombre.replace(/\s+/g, ' ').trim().slice(0, LARGO_NOMBRE);

export interface AsientoVisto {
  readonly nombre: string;
  readonly color: number;
  readonly cpu: boolean;
  readonly conectado: boolean;
}

export interface VistaSala {
  readonly codigo: string;
  readonly reglas: Reglas;
  readonly asientos: readonly AsientoVisto[];
  readonly empezada: boolean;
}

export type MensajeInvitado =
  | { readonly t: 'hola'; readonly token: string }
  | { readonly t: 'sentarse'; readonly nombre: string; readonly color: number }
  | { readonly t: 'reclamar'; readonly asiento: number }
  | { readonly t: 'accion'; readonly version: number; readonly accion: Accion };

export type MensajeAnfitrion =
  | { readonly t: 'sala'; readonly sala: VistaSala; readonly tu: number | null }
  | { readonly t: 'partida'; readonly partida: VistaPartida }
  | { readonly t: 'cerrada' };

const esObjeto = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null;
const esEntero = (x: unknown): x is number => Number.isInteger(x);

/** Lo que llega de otro navegador no es de fiar: solo pasa si tiene la forma exacta. */
export function leeInvitado(m: unknown): MensajeInvitado | null {
  if (!esObjeto(m)) return null;
  switch (m['t']) {
    case 'hola': {
      const token = m['token'];
      return typeof token === 'string' && token.length >= 8 && token.length <= 64
        ? { t: 'hola', token }
        : null;
    }
    case 'sentarse': {
      const { nombre, color } = m as { nombre?: unknown; color?: unknown };
      if (typeof nombre !== 'string' || !esEntero(color) || !(color in COLORES)) return null;
      const limpio = limpiaNombre(nombre);
      return limpio ? { t: 'sentarse', nombre: limpio, color } : null;
    }
    case 'reclamar':
      return esEntero(m['asiento']) ? { t: 'reclamar', asiento: m['asiento'] } : null;
    case 'accion': {
      const accion = leeAccion(m['accion']);
      return accion && esEntero(m['version'])
        ? { t: 'accion', version: m['version'], accion }
        : null;
    }
    default:
      return null;
  }
}

/** «saltar» queda fuera a propósito: solo puede hacerlo quien arbitra. */
function leeAccion(a: unknown): Accion | null {
  if (!esObjeto(a)) return null;
  switch (a['tipo']) {
    case 'tirar':
    case 'seguir':
      return { tipo: a['tipo'] };
    case 'mover':
      return esEntero(a['casilla']) ? { tipo: 'mover', casilla: a['casilla'] } : null;
    case 'categoria':
      return esEntero(a['sector']) ? { tipo: 'categoria', sector: a['sector'] } : null;
    case 'responder':
      return a['opcion'] === null || esEntero(a['opcion'])
        ? { tipo: 'responder', opcion: a['opcion'] }
        : null;
    default:
      return null;
  }
}
