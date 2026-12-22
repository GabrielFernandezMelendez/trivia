import { ClaveBase, ClaveCategoria, contenido } from './categorias';
import { Banco } from './preguntas/banco';
import { CENTRO, Destino, TABLERO, destinos } from './tablero';

export type Azar = () => number;
export const entero = (azar: Azar, n: number): number => Math.min(n - 1, Math.floor(azar() * n));

export interface Reglas {
  /** Categoría que cede su sitio a «Tutor e-learning». */
  readonly cambia: ClaveBase;
  readonly quesitos: 6 | 3;
  /** Aciertos seguidos permitidos por turno; null = sin límite (clásico). */
  readonly racha: number | null;
}
export const REGLAS: Reglas = { cambia: 'art', quesitos: 6, racha: null };
export const SEGUNDOS_PREGUNTA = 35;

export interface Jugador {
  readonly id: number;
  readonly nombre: string;
  readonly color: number;
  readonly cpu: boolean;
  readonly casilla: number;
  readonly quesitos: readonly number[];
}

export interface PreguntaEnCurso {
  readonly sector: number;
  readonly texto: string;
  readonly ref?: string;
  readonly opciones: readonly string[];
  readonly final: boolean;
  readonly premio: boolean;
}

export interface Resultado {
  readonly elegida: number | null;
  readonly correcta: number;
  readonly acierto: boolean;
  readonly porque: string;
}

export type Fase = 'dado' | 'destino' | 'categoria' | 'pregunta' | 'resultado' | 'fin';

/** Lo que puede ver cualquier pantalla. Es JSON puro para poder enviarlo por la red. */
export interface VistaPartida {
  readonly version: number;
  readonly reglas: Reglas;
  readonly jugadores: readonly Jugador[];
  readonly turno: number;
  readonly fase: Fase;
  readonly dado: number | null;
  readonly destinos: readonly Destino[];
  /** Último recorrido hecho, para animarlo. */
  readonly camino: readonly number[];
  readonly pregunta: PreguntaEnCurso | null;
  readonly resultado: Resultado | null;
  readonly ganador: number | null;
}

/** Estado completo. La respuesta correcta y las preguntas gastadas solo las conoce quien arbitra. */
export interface Partida extends VistaPartida {
  readonly aciertos: number;
  readonly secreto: { readonly correcta: number; readonly porque: string } | null;
  readonly usadas: Readonly<Partial<Record<ClaveCategoria, readonly number[]>>>;
}

export type Accion =
  | { readonly tipo: 'tirar' }
  | { readonly tipo: 'mover'; readonly casilla: number }
  | { readonly tipo: 'categoria'; readonly sector: number }
  | { readonly tipo: 'responder'; readonly opcion: number | null }
  | { readonly tipo: 'seguir' }
  | { readonly tipo: 'saltar' };

export interface Asiento {
  readonly nombre: string;
  readonly color: number;
  readonly cpu: boolean;
}

export function creaPartida(reglas: Reglas, asientos: readonly Asiento[]): Partida {
  return {
    version: 0,
    reglas,
    // Campo a campo: un asiento puede traer datos privados que no deben acabar en la vista pública.
    jugadores: asientos.map(({ nombre, color, cpu }, id) => ({
      id,
      nombre,
      color,
      cpu,
      casilla: CENTRO,
      quesitos: [],
    })),
    turno: 0,
    fase: 'dado',
    dado: null,
    destinos: [],
    camino: [],
    pregunta: null,
    resultado: null,
    ganador: null,
    aciertos: 0,
    secreto: null,
    usadas: {},
  };
}

export const completo = (j: Jugador, r: Reglas): boolean => j.quesitos.length >= r.quesitos;

export function vista(p: Partida): VistaPartida {
  const { secreto, usadas, aciertos, ...publica } = p;
  return publica;
}

/** Aplica una acción. Si no toca en esta fase, devuelve la misma partida sin cambios. */
export function aplica(p: Partida, accion: Accion, azar: Azar, banco: Banco): Partida {
  const nueva = resuelve(p, accion, azar, banco);
  return nueva === p ? p : { ...nueva, version: p.version + 1 };
}

function resuelve(p: Partida, accion: Accion, azar: Azar, banco: Banco): Partida {
  const jugador = p.jugadores[p.turno];
  if (accion.tipo === 'saltar') return p.fase === 'fin' ? p : pasaTurno(p);

  switch (p.fase) {
    case 'dado': {
      if (accion.tipo !== 'tirar') return p;
      const dado = 1 + entero(azar, 6);
      return { ...p, fase: 'destino', dado, camino: [], destinos: destinos(jugador.casilla, dado) };
    }
    case 'destino': {
      if (accion.tipo !== 'mover') return p;
      const destino = p.destinos.find((d) => d.casilla === accion.casilla);
      if (!destino) return p;
      const movida: Partida = {
        ...conJugador(p, { ...jugador, casilla: destino.casilla }),
        camino: destino.camino,
        destinos: [],
        dado: null,
      };
      const { tipo, sector } = TABLERO[destino.casilla];
      if (tipo === 'dado') return { ...movida, fase: 'dado' };
      if (tipo === 'centro') {
        return completo(jugador, p.reglas)
          ? pregunta(movida, entero(azar, 6), true, azar, banco)
          : { ...movida, fase: 'categoria' };
      }
      return pregunta(movida, sector!, false, azar, banco);
    }
    case 'categoria':
      if (accion.tipo !== 'categoria' || !Number.isInteger(accion.sector)) return p;
      if (accion.sector < 0 || accion.sector > 5) return p;
      return pregunta({ ...p, camino: [] }, accion.sector, false, azar, banco);
    case 'pregunta': {
      if (accion.tipo !== 'responder' || !p.pregunta || !p.secreto) return p;
      const { opcion } = accion;
      if (opcion !== null && !(opcion in p.pregunta.opciones)) return p;
      const acierto = opcion === p.secreto.correcta;
      const gana = acierto && p.pregunta.premio;
      return {
        ...(gana
          ? conJugador(p, { ...jugador, quesitos: [...jugador.quesitos, p.pregunta.sector] })
          : p),
        fase: 'resultado',
        aciertos: acierto ? p.aciertos + 1 : p.aciertos,
        resultado: { elegida: opcion, acierto, ...p.secreto },
        secreto: null,
        camino: [],
      };
    }
    case 'resultado': {
      if (accion.tipo !== 'seguir' || !p.resultado || !p.pregunta) return p;
      const { acierto } = p.resultado;
      if (acierto && p.pregunta.final) {
        return { ...p, fase: 'fin', ganador: p.turno, pregunta: null, resultado: null };
      }
      const repite = acierto && (p.reglas.racha === null || p.aciertos < p.reglas.racha);
      return repite ? { ...p, fase: 'dado', pregunta: null, resultado: null } : pasaTurno(p);
    }
    case 'fin':
      return p;
  }
}

function conJugador(p: Partida, j: Jugador): Partida {
  return { ...p, jugadores: p.jugadores.map((x) => (x.id === j.id ? j : x)) };
}

function pasaTurno(p: Partida): Partida {
  return {
    ...p,
    turno: (p.turno + 1) % p.jugadores.length,
    fase: 'dado',
    aciertos: 0,
    dado: null,
    destinos: [],
    camino: [],
    pregunta: null,
    resultado: null,
    secreto: null,
  };
}

/** Saca una pregunta que no haya salido; al agotar una categoría, vuelve a empezar. */
function pregunta(p: Partida, sector: number, final: boolean, azar: Azar, banco: Banco): Partida {
  const clave = contenido(sector, p.reglas.cambia);
  const todas = banco[clave];
  const antes = p.usadas[clave] ?? [];
  const gastadas = antes.length >= todas.length ? [] : antes;
  const libres = todas.map((_, i) => i).filter((i) => !gastadas.includes(i));
  const elegida = libres[entero(azar, libres.length)];
  const { texto, correcta, falsas, porque, ref } = todas[elegida];
  const opciones =
    falsas.length === 1 ? ['Verdadero', 'Falso'] : baraja([correcta, ...falsas], azar);
  const jugador = p.jugadores[p.turno];
  const premio =
    !final && TABLERO[jugador.casilla].tipo === 'sede' && !jugador.quesitos.includes(sector);
  return {
    ...p,
    fase: 'pregunta',
    pregunta: { sector, texto, ref, opciones, final, premio },
    secreto: { correcta: opciones.indexOf(correcta), porque },
    usadas: { ...p.usadas, [clave]: [...gastadas, elegida] },
  };
}

function baraja<T>(lista: readonly T[], azar: Azar): T[] {
  const r = [...lista];
  for (let i = r.length - 1; i > 0; i--) {
    const k = entero(azar, i + 1);
    [r[i], r[k]] = [r[k], r[i]];
  }
  return r;
}
