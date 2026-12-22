import { COLORES, MAX_JUGADORES, MIN_JUGADORES } from '../dominio/colores';
import { decide } from '../dominio/cpu';
import {
  Accion,
  Azar,
  Fase,
  Partida,
  Reglas,
  SEGUNDOS_PREGUNTA,
  VistaPartida,
  aplica,
  creaPartida,
  vista,
} from '../dominio/partida';
import { Banco } from '../dominio/preguntas/banco';
import { MensajeAnfitrion, VistaSala, leeInvitado, limpiaNombre } from './protocolo';
import { CanalRed } from './puertos/canal-red';

export interface AsientoArbitro {
  /** Identifica al navegador que ocupa el asiento; null si se juega en esta pantalla o es CPU. */
  token: string | null;
  nombre: string;
  color: number;
  cpu: boolean;
  conectado: boolean;
}

/** Lo que se guarda para poder continuar tras recargar la página. */
export interface Guardado {
  readonly codigo: string | null;
  readonly reglas: Reglas;
  readonly asientos: readonly AsientoArbitro[];
  readonly partida: Partida | null;
}

export interface Dependencias {
  readonly azar: Azar;
  readonly banco: Banco;
  /** `aqui` es el asiento de quien juega en esta pantalla dentro de una sala, si lo hay. */
  readonly alCambiarSala: (sala: VistaSala, aqui: number | null) => void;
  readonly alCambiarPartida: (partida: VistaPartida) => void;
  readonly guarda: (datos: Guardado) => void;
}

const PIENSA: Readonly<Record<Fase, number>> = {
  dado: 750,
  destino: 1500,
  categoria: 1000,
  pregunta: 2400,
  resultado: 2000,
  fin: 0,
};
const MS_AUSENTE = 12_000;
/** Margen sobre el tiempo de respuesta, por si la pantalla del invitado va retrasada. */
const MS_PREGUNTA = (SEGUNDOS_PREGUNTA + 20) * 1000;
const MS_RESULTADO = 25_000;

/**
 * Único dueño de la partida. En un solo ordenador trabaja sin red; en una sala, corre en el
 * navegador del anfitrión, valida lo que piden los invitados y les envía el estado.
 */
export class Arbitro {
  /** Multiplica la velocidad de los turnos automáticos. */
  velocidad = 1;
  private partida: Partida | null;
  private asientos: AsientoArbitro[];
  private reglas: Reglas;
  private readonly tokens = new Map<string, string>();
  private readonly ausentes = new Set<number>();
  private readonly esperas = new Map<number, ReturnType<typeof setTimeout>>();
  private reloj?: ReturnType<typeof setTimeout>;
  private mostrada = -1;

  constructor(
    private readonly dep: Dependencias,
    datos: Guardado,
    private readonly canal: CanalRed | null = null,
  ) {
    this.partida = datos.partida;
    this.reglas = datos.reglas;
    this.codigo = datos.codigo;
    // Al recuperar una sala, los invitados aún no han vuelto a conectar.
    this.asientos = datos.asientos.map((a) => ({ ...a, conectado: a.token === null }));
    canal?.alRecibir((m, de) => this.recibe(m, de));
    canal?.alCaer((de) => this.cae(de));
    this.asientos.forEach((a, i) => !a.conectado && this.partida && this.marcaAusente(i));
    this.difundeSala();
    if (this.partida) this.difundePartida();
  }

  readonly codigo: string | null;

  /* ---------- sala ---------- */

  cambiaReglas(reglas: Reglas): void {
    if (this.partida) return;
    this.reglas = reglas;
    this.difundeSala();
  }

  /** Sienta a alguien en esta pantalla o, si ya hay uno local, cambia sus datos. */
  sientaLocal(nombre: string, color: number): void {
    const i = this.asientos.findIndex((a) => !a.token && !a.cpu);
    this.sienta(i, {
      token: null,
      nombre: limpiaNombre(nombre),
      color,
      cpu: false,
      conectado: true,
    });
  }

  levantaLocal(): void {
    this.quita(this.asientos.findIndex((a) => !a.token && !a.cpu));
  }

  ponCpu(): void {
    const n = this.asientos.filter((a) => a.cpu).length + 1;
    const color = COLORES.findIndex((_, i) => this.libre(i, -1));
    this.sienta(-1, { token: null, nombre: `CPU ${n}`, color, cpu: true, conectado: true });
  }

  quita(i: number): void {
    if (this.partida || !this.asientos[i]) return;
    this.asientos.splice(i, 1);
    this.difundeSala();
  }

  empieza(): boolean {
    const n = this.asientos.length;
    if (this.partida || n < MIN_JUGADORES || n > MAX_JUGADORES) return false;
    this.partida = creaPartida(this.reglas, this.asientos);
    this.asientos.forEach((a, i) => !a.conectado && this.marcaAusente(i));
    this.difundeSala();
    this.difundePartida();
    return true;
  }

  /** Vuelve a la sala con la misma gente para jugar otra. */
  revancha(): void {
    clearTimeout(this.reloj);
    this.esperas.forEach((e) => clearTimeout(e));
    this.ausentes.clear();
    this.partida = null;
    this.mostrada = -1;
    this.difundeSala();
  }

  private libre(color: number, salvo: number): boolean {
    return this.asientos.every((a, i) => i === salvo || a.color !== color);
  }

  private sienta(i: number, a: AsientoArbitro): boolean {
    if (this.partida || !a.nombre || !this.libre(a.color, i)) return false;
    if (i < 0 && this.asientos.length >= MAX_JUGADORES) return false;
    if (i < 0) this.asientos.push(a);
    else this.asientos[i] = a;
    this.difundeSala();
    return true;
  }

  /* ---------- partida ---------- */

  actua(accion: Accion): void {
    if (!this.partida) return;
    const nueva = aplica(this.partida, accion, this.dep.azar, this.dep.banco);
    if (nueva === this.partida) return;
    this.partida = nueva;
    clearTimeout(this.reloj);
    this.difundePartida();
  }

  /** La pantalla ha terminado de animar esta versión: ya se puede mover la CPU. */
  listo(version: number): void {
    this.mostrada = version;
    this.programa();
  }

  destruye(): void {
    clearTimeout(this.reloj);
    this.esperas.forEach((e) => clearTimeout(e));
    this.canal?.envia({ t: 'cerrada' } satisfies MensajeAnfitrion);
    this.canal?.cierra();
  }

  private programa(): void {
    clearTimeout(this.reloj);
    const p = this.partida;
    if (!p || p.fase === 'fin' || p.version !== this.mostrada) return;
    if (this.asientos[p.turno].cpu || this.ausentes.has(p.turno)) {
      const ms = PIENSA[p.fase] / this.velocidad;
      this.reloj = setTimeout(() => this.actua(decide(p, this.dep.azar)!), ms);
    } else if (this.canal && p.fase === 'pregunta') {
      this.reloj = setTimeout(() => this.actua({ tipo: 'responder', opcion: null }), MS_PREGUNTA);
    } else if (this.canal && p.fase === 'resultado') {
      this.reloj = setTimeout(() => this.actua({ tipo: 'seguir' }), MS_RESULTADO);
    }
  }

  /* ---------- red ---------- */

  private recibe(crudo: unknown, de: string): void {
    const m = leeInvitado(crudo);
    if (!m) return;
    if (m.t === 'hola') {
      this.tokens.set(de, m.token);
      this.conecta(this.asientoDe(de));
      this.difundeSala();
      if (this.partida) this.manda({ t: 'partida', partida: vista(this.partida) }, de);
      return;
    }
    const token = this.tokens.get(de);
    if (!token) return;
    const i = this.asientoDe(de);
    switch (m.t) {
      case 'sentarse':
        // Si alguien se adelanta con el color, se responde con la sala al día para que elija otro.
        if (
          !this.sienta(i, { token, nombre: m.nombre, color: m.color, cpu: false, conectado: true })
        )
          this.difundeSala();
        break;
      case 'reclamar': {
        const a = this.asientos[m.asiento];
        if (i >= 0 || !this.partida || !a?.token || a.conectado) return;
        a.token = token;
        this.conecta(m.asiento);
        this.difundeSala();
        break;
      }
      case 'accion':
        if (i >= 0 && i === this.partida?.turno && m.version === this.partida.version)
          this.actua(m.accion);
    }
  }

  private asientoDe(conexion: string): number {
    const token = this.tokens.get(conexion);
    return token ? this.asientos.findIndex((a) => a.token === token) : -1;
  }

  private conecta(i: number): void {
    if (i < 0) return;
    this.asientos[i].conectado = true;
    clearTimeout(this.esperas.get(i));
    if (this.ausentes.delete(i)) this.programa();
  }

  private cae(de: string): void {
    const i = this.asientoDe(de);
    const token = this.tokens.get(de);
    this.tokens.delete(de);
    // Tras una reconexión rápida, la conexión vieja puede caer después de abrirse la nueva.
    if (i < 0 || [...this.tokens.values()].includes(token!)) return;
    this.asientos[i].conectado = false;
    if (this.partida) this.marcaAusente(i);
    this.difundeSala();
  }

  /** Pasado un rato sin volver, juega la CPU en su lugar para no bloquear al resto. */
  private marcaAusente(i: number): void {
    clearTimeout(this.esperas.get(i));
    this.esperas.set(
      i,
      setTimeout(() => {
        this.ausentes.add(i);
        this.programa();
      }, MS_AUSENTE),
    );
  }

  private manda(m: MensajeAnfitrion, a?: string): void {
    this.canal?.envia(m, a);
  }

  private difundeSala(): void {
    const sala: VistaSala = {
      codigo: this.codigo ?? '',
      reglas: this.reglas,
      asientos: this.asientos.map(({ token, ...a }) => ({ ...a })),
      empezada: this.partida !== null,
    };
    for (const de of this.tokens.keys()) {
      const i = this.asientoDe(de);
      this.manda({ t: 'sala', sala, tu: i < 0 ? null : i }, de);
    }
    const aqui = this.asientos.findIndex((a) => !a.token && !a.cpu);
    this.dep.alCambiarSala(sala, aqui < 0 ? null : aqui);
    this.persiste();
  }

  private difundePartida(): void {
    const partida = vista(this.partida!);
    this.manda({ t: 'partida', partida });
    this.dep.alCambiarPartida(partida);
    this.persiste();
  }

  private persiste(): void {
    const { codigo, reglas, asientos, partida } = this;
    this.dep.guarda({ codigo, reglas, asientos, partida });
  }
}
