import { REGLAS, VistaPartida } from '../dominio/partida';
import { BANCO } from '../dominio/preguntas/banco';
import { Arbitro, Guardado } from './arbitro';
import { MensajeAnfitrion, VistaSala, creaCodigo, leeCodigo, leeInvitado } from './protocolo';
import { CanalRed } from './puertos/canal-red';

class CanalFalso implements CanalRed {
  readonly salida: { m: MensajeAnfitrion; a?: string }[] = [];
  recibe: (m: unknown, de: string) => void = () => {};
  cae: (de: string) => void = () => {};
  abre = async () => {};
  entra = async () => {};
  envia = (m: unknown, a?: string) => void this.salida.push({ m: m as MensajeAnfitrion, a });
  alRecibir = (f: (m: unknown, de: string) => void) => void (this.recibe = f);
  alCaer = (f: (de: string) => void) => void (this.cae = f);
  cierra = () => {};
  ultimaSala(a: string) {
    return this.salida.filter((x) => x.a === a && x.m.t === 'sala').at(-1)!.m as Extract<
      MensajeAnfitrion,
      { t: 'sala' }
    >;
  }
}

const VACIA: Guardado = { codigo: 'BCDFG', reglas: REGLAS, asientos: [], partida: null };
const TOKEN = (n: number) => `token-de-prueba-${n}`;

function monta(datos = VACIA) {
  const canal = new CanalFalso();
  const m = {
    canal,
    sala: null as unknown as VistaSala,
    partida: null as VistaPartida | null,
    guardado: datos,
  };
  const arbitro = new Arbitro(
    {
      azar: () => 0.3,
      banco: BANCO,
      alCambiarSala: (s) => (m.sala = s),
      alCambiarPartida: (p) => (m.partida = p),
      guarda: (g) => (m.guardado = structuredClone(g)),
    },
    datos,
    canal,
  );
  const entra = (n: number, nombre = `Inv${n}`, color = n) => {
    canal.recibe({ t: 'hola', token: TOKEN(n) }, `c${n}`);
    canal.recibe({ t: 'sentarse', nombre, color }, `c${n}`);
  };
  return Object.assign(m, { arbitro, entra });
}

describe('protocolo', () => {
  it('lee los códigos que crea, con minúsculas y espacios', () => {
    const c = creaCodigo(Math.random);
    expect(leeCodigo(` ${c.toLowerCase().slice(0, 3)} ${c.slice(3)}`)).toBe(c);
    for (const mal of ['', 'ABC', 'BCDFGH', 'BCDF0', '<b>xx']) expect(leeCodigo(mal)).toBeNull();
  });

  it('descarta mensajes mal formados y el «saltar» de un invitado', () => {
    for (const m of [
      null,
      'hola',
      { t: 'hola', token: 1 },
      { t: 'sentarse', nombre: '   ', color: 1 },
      { t: 'sentarse', nombre: 'A', color: 99 },
      { t: 'accion', version: 1, accion: { tipo: 'saltar' } },
      { t: 'accion', version: 1, accion: { tipo: 'mover', casilla: '3' } },
    ])
      expect(leeInvitado(m)).toBeNull();
    const largo = leeInvitado({ t: 'sentarse', nombre: 'x'.repeat(99), color: 0 });
    expect(largo).toMatchObject({ nombre: 'x'.repeat(14) });
  });
});

describe('sala', () => {
  it('no admite dos personas con el mismo color ni más de 14', () => {
    const m = monta();
    m.entra(1, 'Ana', 3);
    m.entra(2, 'Luis', 3);
    expect(m.sala.asientos.map((a) => a.nombre)).toEqual(['Ana']);
    expect(m.canal.ultimaSala('c2').tu).toBeNull();
    m.canal.recibe({ t: 'sentarse', nombre: 'Luis', color: 4 }, 'c2');
    expect(m.canal.ultimaSala('c2').tu).toBe(1);
    for (let i = 0; i < 20; i++) m.arbitro.ponCpu();
    expect(m.sala.asientos.length).toBe(14);
    expect(new Set(m.sala.asientos.map((a) => a.color)).size).toBe(14);
  });

  it('nunca envía los tokens ni la respuesta correcta', () => {
    const m = monta();
    m.entra(1);
    m.entra(2);
    m.arbitro.empieza();
    m.canal.recibe({ t: 'accion', version: 0, accion: { tipo: 'tirar' } }, 'c1');
    const casilla = m.partida!.destinos[0].casilla;
    m.canal.recibe({ t: 'accion', version: 1, accion: { tipo: 'mover', casilla } }, 'c1');
    expect(m.partida!.fase).toBe('pregunta');
    const todo = JSON.stringify(m.canal.salida);
    expect(todo).not.toContain('token-de-prueba');
    expect(todo).not.toContain('secreto');
  });

  it('solo actúa quien tiene el turno y sobre la versión actual', () => {
    const m = monta();
    m.entra(1);
    m.entra(2);
    m.arbitro.empieza();
    m.canal.recibe({ t: 'accion', version: 0, accion: { tipo: 'tirar' } }, 'c2');
    m.canal.recibe({ t: 'accion', version: 7, accion: { tipo: 'tirar' } }, 'c1');
    expect(m.partida!.version).toBe(0);
    m.canal.recibe({ t: 'accion', version: 0, accion: { tipo: 'tirar' } }, 'c1');
    expect(m.partida!.fase).toBe('destino');
  });
});

describe('revancha', () => {
  it('vuelve a la sala con la misma gente y permite empezar de cero', () => {
    const m = monta();
    m.entra(1);
    m.entra(2);
    m.arbitro.empieza();
    m.arbitro.actua({ tipo: 'tirar' });
    m.arbitro.revancha();
    expect(m.sala).toMatchObject({
      empezada: false,
      asientos: [{ nombre: 'Inv1' }, { nombre: 'Inv2' }],
    });
    m.entra(3);
    expect(m.arbitro.empieza()).toBe(true);
    expect(m.partida).toMatchObject({ version: 0, fase: 'dado' });
    expect(m.partida!.jugadores.length).toBe(3);
  });
});

describe('desconexiones', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it('la CPU sustituye a quien se cae y le devuelve el mando al volver', () => {
    const m = monta();
    m.entra(1);
    m.entra(2);
    m.arbitro.empieza();
    m.arbitro.listo(0);
    m.canal.cae('c1');
    expect(m.sala.asientos[0].conectado).toBe(false);
    vi.advanceTimersByTime(11_000);
    expect(m.partida!.version).toBe(0);
    vi.advanceTimersByTime(3_000);
    expect(m.partida!.version).toBe(1);
    m.canal.recibe({ t: 'hola', token: TOKEN(1) }, 'c1bis');
    expect(m.canal.ultimaSala('c1bis').tu).toBe(0);
    m.arbitro.listo(1);
    vi.advanceTimersByTime(60_000);
    expect(m.partida!.version).toBe(1);
  });

  it('la caída tardía de la conexión vieja no echa a quien ya ha vuelto', () => {
    const m = monta();
    m.entra(1);
    m.canal.recibe({ t: 'hola', token: TOKEN(1) }, 'nueva');
    m.canal.cae('c1');
    expect(m.sala.asientos[0].conectado).toBe(true);
  });

  it('alguien sin su sesión puede reclamar un asiento vacío, pero no uno ocupado', () => {
    const m = monta();
    m.entra(1);
    m.entra(2);
    m.arbitro.empieza();
    m.canal.recibe({ t: 'hola', token: TOKEN(9) }, 'c9');
    m.canal.recibe({ t: 'reclamar', asiento: 0 }, 'c9');
    expect(m.canal.ultimaSala('c9').tu).toBeNull();
    m.canal.cae('c1');
    m.canal.recibe({ t: 'reclamar', asiento: 0 }, 'c9');
    expect(m.canal.ultimaSala('c9').tu).toBe(0);
  });

  it('una pregunta sin responder acaba caducando', () => {
    const m = monta();
    m.entra(1);
    m.entra(2);
    m.arbitro.empieza();
    m.arbitro.actua({ tipo: 'tirar' });
    m.arbitro.actua({ tipo: 'mover', casilla: m.partida!.destinos[0].casilla });
    m.arbitro.listo(m.partida!.version);
    vi.advanceTimersByTime(56_000);
    expect(m.partida!.resultado).toMatchObject({ elegida: null, acierto: false });
  });

  it('el anfitrión recupera la sala tras recargar y los invitados vuelven a su sitio', () => {
    const m = monta();
    m.arbitro.sientaLocal('Host', 0);
    m.entra(1);
    m.arbitro.empieza();
    m.arbitro.actua({ tipo: 'tirar' });
    const r = monta(m.guardado);
    expect(r.partida).toEqual(m.partida);
    expect(r.sala.asientos.map((a) => a.conectado)).toEqual([true, false]);
    r.canal.recibe({ t: 'hola', token: TOKEN(1) }, 'x');
    expect(r.canal.ultimaSala('x').tu).toBe(1);
  });
});
