import { Accion, Azar, Jugador, Partida, completo, entero } from './partida';
import { CENTRO, TABLERO, distancia } from './tablero';

const ACIERTO_CPU = 0.62;

/** Decide la siguiente acción de un jugador automático. */
export function decide(p: Partida, azar: Azar): Accion | null {
  const j = p.jugadores[p.turno];
  switch (p.fase) {
    case 'dado':
      return { tipo: 'tirar' };
    case 'destino': {
      const mejor = [...p.destinos].sort(
        (a, b) => valor(p, j, b.casilla) - valor(p, j, a.casilla),
      )[0];
      return { tipo: 'mover', casilla: mejor.casilla };
    }
    case 'categoria':
      return { tipo: 'categoria', sector: entero(azar, 6) };
    case 'pregunta':
      return {
        tipo: 'responder',
        opcion:
          azar() < ACIERTO_CPU ? p.secreto!.correcta : entero(azar, p.pregunta!.opciones.length),
      };
    case 'resultado':
      return { tipo: 'seguir' };
    case 'fin':
      return null;
  }
}

/** Prefiere los quesitos que le faltan y, si ya los tiene todos, acercarse al centro. */
function valor(p: Partida, j: Jugador, casilla: number): number {
  const { tipo, sector } = TABLERO[casilla];
  if (completo(j, p.reglas)) return casilla === CENTRO ? 100 : 40 - distancia(casilla, CENTRO);
  if (tipo === 'centro') return 3;
  if (tipo === 'sede') return j.quesitos.includes(sector!) ? 1 : 50;
  const faltan = TABLERO.filter((c) => c.tipo === 'sede' && !j.quesitos.includes(c.sector!));
  const cerca = Math.min(...faltan.map((c) => distancia(c.id, casilla)));
  return (tipo === 'dado' ? 12 : 5) + 20 - cerca * 0.5;
}
