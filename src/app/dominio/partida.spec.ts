import { BASES } from './categorias';
import { COLORES } from './colores';
import { decide } from './cpu';
import { Asiento, Partida, REGLAS, aplica, creaPartida, vista } from './partida';
import { BANCO } from './preguntas/banco';
import { TABLERO, destinos } from './tablero';

/** Azar reproducible (mulberry32). */
function semilla(a: number) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const asientos = (n: number): Asiento[] =>
  Array.from({ length: n }, (_, i) => ({ nombre: `J${i + 1}`, color: i, cpu: true }));
const nueva = (n = 2, reglas = REGLAS) => creaPartida(reglas, asientos(n));
const azar = semilla(1);

/** Coloca al jugador en turno a un paso de una casilla y lo mueve allí. */
function mueveA(p: Partida, casilla: number, quesitos: number[] = []): Partida {
  const jugadores = p.jugadores.map((j) => (j.id === p.turno ? { ...j, quesitos } : j));
  return aplica(
    { ...p, jugadores, fase: 'destino', destinos: [{ casilla, camino: [casilla] }] },
    { tipo: 'mover', casilla },
    azar,
    BANCO,
  );
}
const responde = (p: Partida, bien: boolean) => {
  const c = p.secreto!.correcta;
  const opcion = bien ? c : (c + 1) % p.pregunta!.opciones.length;
  return aplica(p, { tipo: 'responder', opcion }, azar, BANCO);
};
const sede = (s: number) => TABLERO.find((c) => c.tipo === 'sede' && c.sector === s)!.id;

describe('tablero', () => {
  it('tiene 73 casillas, seis sedes y doce «tira otra vez»', () => {
    expect(TABLERO.length).toBe(73);
    expect(TABLERO.filter((c) => c.tipo === 'sede').length).toBe(6);
    expect(TABLERO.filter((c) => c.tipo === 'dado').length).toBe(12);
  });

  it('todas las conexiones son de ida y vuelta', () => {
    for (const c of TABLERO) for (const v of c.vecinas) expect(TABLERO[v].vecinas).toContain(c.id);
  });

  it('siempre hay destino, a la distancia exacta y sin dar media vuelta', () => {
    for (const c of TABLERO)
      for (let d = 1; d <= 6; d++) {
        const r = destinos(c.id, d);
        expect(r.length).toBeGreaterThan(0);
        for (const { casilla, camino } of r) {
          expect(camino.length).toBe(d);
          expect(camino.at(-1)).toBe(casilla);
          const todo = [c.id, ...camino];
          for (let i = 2; i < todo.length; i++) expect(todo[i]).not.toBe(todo[i - 2]);
        }
      }
  });
});

describe('banco de preguntas', () => {
  it('cada pregunta tiene opciones distintas, y las de dos son verdadero o falso', () => {
    for (const lista of Object.values(BANCO))
      for (const q of lista) {
        const ops = [q.correcta, ...q.falsas];
        expect(new Set(ops).size).toBe(ops.length);
        expect([2, 4]).toContain(ops.length);
        if (ops.length === 2) expect([...ops].sort()).toEqual(['Falso', 'Verdadero']);
      }
  });
});

describe('partida', () => {
  it('hay un color distinto para cada uno de los 14 jugadores', () => {
    expect(new Set(COLORES.map((c) => c.color)).size).toBe(14);
  });

  it('ignora las acciones que no tocan en la fase', () => {
    const p = nueva();
    expect(aplica(p, { tipo: 'seguir' }, azar, BANCO)).toBe(p);
    const q = aplica(p, { tipo: 'tirar' }, azar, BANCO);
    expect(aplica(q, { tipo: 'mover', casilla: 999 }, azar, BANCO)).toBe(q);
  });

  it('acertar en una sede da el quesito y deja volver a tirar', () => {
    let p = responde(mueveA(nueva(), sede(2)), true);
    expect(p.jugadores[0].quesitos).toEqual([2]);
    p = aplica(p, { tipo: 'seguir' }, azar, BANCO);
    expect([p.turno, p.fase]).toEqual([0, 'dado']);
  });

  it('no se repite un quesito que ya se tiene', () => {
    const p = responde(mueveA(nueva(), sede(2), [2]), true);
    expect(p.jugadores[0].quesitos).toEqual([2]);
  });

  it('fallar o quedarse sin tiempo pasa el turno', () => {
    let p = responde(mueveA(nueva(), sede(0)), false);
    expect(p.jugadores[0].quesitos).toEqual([]);
    expect(aplica(p, { tipo: 'seguir' }, azar, BANCO).turno).toBe(1);
    p = aplica(mueveA(nueva(), sede(0)), { tipo: 'responder', opcion: null }, azar, BANCO);
    expect(p.resultado).toMatchObject({ acierto: false, elegida: null });
  });

  it('la racha limitada pasa el turno al llegar al máximo', () => {
    let p = nueva(2, { ...REGLAS, racha: 1 });
    p = aplica(responde(mueveA(p, sede(0)), true), { tipo: 'seguir' }, azar, BANCO);
    expect(p.turno).toBe(1);
  });

  it('el centro deja elegir categoría hasta tener todos los quesitos; entonces es la final', () => {
    expect(mueveA(nueva(), 0, [1]).fase).toBe('categoria');
    let p = mueveA(nueva(), 0, [0, 1, 2, 3, 4, 5]);
    expect(p.pregunta!.final).toBe(true);
    p = aplica(responde(p, true), { tipo: 'seguir' }, azar, BANCO);
    expect([p.fase, p.ganador]).toEqual(['fin', 0]);
  });

  it('la vista pública no lleva la respuesta correcta', () => {
    const v = vista(mueveA(nueva(), sede(1)));
    expect(v).not.toHaveProperty('secreto');
    expect(v).not.toHaveProperty('usadas');
  });

  it('el sector sustituido pregunta sobre el curso de tutor', () => {
    const textos = BANCO.tut.map((q) => q.texto);
    BASES.forEach((cambia, s) => {
      const p = mueveA(nueva(2, { ...REGLAS, cambia }), sede(s));
      expect(textos).toContain(p.pregunta!.texto);
    });
  });

  it('partidas completas de 2 y de 14 jugadores acaban con ganador y sin repetir preguntas', () => {
    for (const n of [2, 14])
      for (let s = 0; s < 5; s++) {
        const a = semilla(s * 100 + n);
        let p = nueva(n);
        for (let i = 0; p.fase !== 'fin' && i < 20000; i++) {
          const antes = p;
          p = aplica(p, decide(p, a)!, a, BANCO);
          expect(p).not.toBe(antes);
          for (const u of Object.values(p.usadas)) expect(new Set(u).size).toBe(u.length);
        }
        expect(p.jugadores[p.ganador!].quesitos.length).toBe(6);
      }
  });
});
