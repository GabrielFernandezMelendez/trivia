import { Injectable, computed, inject, signal } from '@angular/core';
import { BASES, contenido } from '../dominio/categorias';
import { Accion, Asiento, REGLAS, Reglas, VistaPartida } from '../dominio/partida';
import { BANCO } from '../dominio/preguntas/banco';
import { Arbitro, AsientoArbitro, Guardado } from './arbitro';
import { Cartel, Director } from './director';
import { MensajeAnfitrion, VistaSala, creaCodigo } from './protocolo';
import { ALMACEN } from './puertos/almacen';
import { CREA_CANAL, CanalRed, ErrorRed, FalloRed } from './puertos/canal-red';
import { Escenario } from './puertos/escenario';
import { SONIDO } from './puertos/sonido';

export type Modo = 'local' | 'anfitrion' | 'invitado';
export type Pagina = 'inicio' | 'local' | 'unirse' | 'sala' | 'partida';

const GUARDADA = 'partida';
const TOKEN = 'isla-trivial:token';
const MENSAJES: Readonly<Record<FalloRed, string>> = {
  'no-existe': 'No hay ninguna sala abierta con ese código. Compruébalo con quien la creó.',
  ocupado: 'La sala sigue abierta en otra pestaña. Ciérrala y vuelve a intentarlo.',
  'sin-servicio': 'No se ha podido conectar. Revisa la conexión o prueba con otra red.',
};
const aleatorio = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) =>
    b.toString(16).padStart(2, '0'),
  ).join('');
const pausa = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Coordina páginas, partida y salas. La interfaz solo lee sus señales y llama a sus métodos. */
@Injectable({ providedIn: 'root' })
export class Juego {
  private readonly almacen = inject(ALMACEN);
  private readonly sonido = inject(SONIDO);
  private readonly creaCanal = inject(CREA_CANAL);

  readonly pagina = signal<Pagina>('inicio');
  readonly modo = signal<Modo>('local');
  readonly vista = signal<VistaPartida | null>(null);
  readonly sala = signal<VistaSala | null>(null);
  readonly miAsiento = signal<number | null>(null);
  readonly soloMira = signal(false);
  readonly ocupada = signal(false);
  readonly cartel = signal<Cartel | null>(null);
  readonly numero = signal<number | null>(null);
  readonly conectando = signal(false);
  readonly reconectando = signal(false);
  readonly aviso = signal<string | null>(null);
  readonly codigoPedido = signal<string | null>(null);
  readonly mapa = signal(false);
  readonly silencio = signal(false);
  readonly velocidad = signal(1);
  readonly guardada = signal(this.almacen.lee<Guardado>(GUARDADA)?.partida ? true : false);

  readonly esMiTurno = computed(() => {
    const v = this.vista();
    return v !== null && this.esMio(v.turno);
  });
  readonly arbitra = computed(() => this.modo() !== 'invitado');

  private escena: Escenario | null = null;
  private director: Director | null = null;
  private arbitro: Arbitro | null = null;
  private canal: CanalRed | null = null;
  private ultima: VistaPartida | null = null;
  private intento = 0;

  /* ---------- escenario ---------- */

  conecta(escena: Escenario): void {
    this.escena = escena;
    this.director = new Director(escena, this.sonido, {
      muestra: (v) => this.vista.set(v),
      ocupada: (si) => this.ocupada.set(si),
      cartel: (c) => this.cartel.set(c),
      numero: (n) => this.numero.set(n),
      esMio: (j) => this.esMio(j),
      listo: (version) => this.arbitro?.listo(version),
    });
    escena.alTocar((casilla) => {
      if (this.puedeActuar() && this.vista()!.fase === 'destino')
        this.actua({ tipo: 'mover', casilla });
    });
    this.decora(REGLAS);
  }

  decora({ cambia }: Reglas): void {
    this.escena?.monta(BASES.map((_, s) => contenido(s, cambia)));
  }

  realza(casilla: number | null): void {
    this.escena?.realza(casilla);
  }

  alternaMapa(): void {
    this.mapa.update((v) => !v);
    this.escena?.mapa(this.mapa());
  }

  alternaSonido(): void {
    this.silencio.update((v) => !v);
    this.sonido.silencio = this.silencio();
  }

  cambiaVelocidad(): void {
    this.velocidad.update((v) => (v === 1 ? 3 : v === 3 ? 8 : 1));
    this.aplicaVelocidad();
  }

  private aplicaVelocidad(): void {
    if (this.director) this.director.velocidadCpu = this.velocidad();
    if (this.arbitro) this.arbitro.velocidad = this.velocidad();
  }

  /* ---------- un solo ordenador ---------- */

  juegaAqui(reglas: Reglas, jugadores: readonly Asiento[]): void {
    const asientos: AsientoArbitro[] = jugadores.map((j) => ({
      ...j,
      token: null,
      conectado: true,
    }));
    this.arranca('local', { codigo: null, reglas, asientos, partida: null });
    this.arbitro!.empieza();
  }

  /** Retoma la última partida guardada en este navegador, sea local o de una sala propia. */
  async continua(): Promise<void> {
    const datos = this.almacen.lee<Guardado>(GUARDADA);
    if (!datos?.partida) return;
    if (datos.codigo) await this.abreSala(datos);
    else this.arranca('local', datos);
  }

  private arranca(modo: Modo, datos: Guardado, canal: CanalRed | null = null): void {
    this.modo.set(modo);
    this.canal = canal;
    this.arbitro = new Arbitro(
      {
        azar: Math.random,
        banco: BANCO,
        alCambiarSala: (s, aqui) => {
          this.miAsiento.set(aqui);
          this.recibeSala(s);
        },
        alCambiarPartida: (p) => this.recibePartida(p),
        guarda: (g) => {
          if (!g.partida) return;
          if (g.partida.fase === 'fin') this.almacen.borra(GUARDADA);
          else this.almacen.guarda(GUARDADA, g);
          this.guardada.set(g.partida.fase !== 'fin');
        },
      },
      datos,
      canal,
    );
    this.aplicaVelocidad();
  }

  /* ---------- salas ---------- */

  async creaSala(): Promise<void> {
    await this.abreSala({ codigo: null, reglas: REGLAS, asientos: [], partida: null });
  }

  private async abreSala(datos: Guardado): Promise<void> {
    await this.intenta(async (vigente) => {
      const canal = this.creaCanal();
      for (let n = 0; ; n++) {
        const codigo = datos.codigo ?? creaCodigo(Math.random);
        try {
          await canal.abre(codigo);
          if (!vigente()) return canal.cierra();
          this.arranca('anfitrion', { ...datos, codigo }, canal);
          return;
        } catch (e) {
          // Al recargar, el servidor tarda unos segundos en soltar el código anterior.
          if (!(e instanceof ErrorRed) || e.fallo !== 'ocupado' || n >= 6) throw e;
          if (datos.codigo) await pausa(2500);
        }
      }
    });
  }

  async entraEnSala(codigo: string): Promise<void> {
    this.codigoPedido.set(codigo);
    await this.intenta(async (vigente) => {
      const canal = this.creaCanal();
      canal.alRecibir((m) => vigente() && this.recibeDelAnfitrion(m as MensajeAnfitrion));
      canal.alCaer(() => vigente() && void this.reconecta(canal, codigo, vigente));
      await canal.entra(codigo).catch((e: unknown) => {
        // En redes lentas el primer intento a veces no llega a tiempo.
        if (e instanceof ErrorRed && e.fallo === 'sin-servicio' && vigente())
          return canal.entra(codigo);
        throw e;
      });
      if (!vigente()) return canal.cierra();
      this.modo.set('invitado');
      this.canal = canal;
      canal.envia({ t: 'hola', token: this.token() });
    });
  }

  private async reconecta(canal: CanalRed, codigo: string, vigente: () => boolean): Promise<void> {
    this.reconectando.set(true);
    while (vigente()) {
      try {
        await canal.entra(codigo);
        canal.envia({ t: 'hola', token: this.token() });
        this.reconectando.set(false);
        return;
      } catch {
        await pausa(3000);
      }
    }
  }

  private async intenta(accion: (vigente: () => boolean) => Promise<void>): Promise<void> {
    const n = ++this.intento;
    this.aviso.set(null);
    this.conectando.set(true);
    try {
      await accion(() => n === this.intento);
    } catch (e) {
      if (n === this.intento)
        this.aviso.set(MENSAJES[e instanceof ErrorRed ? e.fallo : 'sin-servicio']);
    } finally {
      if (n === this.intento) this.conectando.set(false);
    }
  }

  private recibeDelAnfitrion(m: MensajeAnfitrion): void {
    switch (m.t) {
      case 'sala':
        this.miAsiento.set(m.tu);
        this.recibeSala(m.sala);
        break;
      case 'partida':
        if (m.partida.version !== this.ultima?.version) this.recibePartida(m.partida);
        break;
      case 'cerrada':
        this.sale();
        this.aviso.set('Quien creó la sala la ha cerrado.');
    }
  }

  private recibeSala(s: VistaSala): void {
    if (s.reglas.cambia !== this.sala()?.reglas.cambia) this.decora(s.reglas);
    this.sala.set(s);
    if (s.empezada || (this.modo() === 'local' && !this.ultima)) return;
    // Sala sin partida: se está esperando a la gente o se ha pedido la revancha.
    if (this.ultima) {
      this.director?.termina();
      this.ultima = null;
      this.vista.set(null);
    }
    this.pagina.set(this.modo() === 'local' ? 'local' : 'sala');
  }

  private recibePartida(p: VistaPartida): void {
    this.ultima = p;
    this.pagina.set('partida');
    this.director?.recibe(p);
  }

  /** Vale para el anfitrión y para los invitados. */
  sientate(nombre: string, color: number): void {
    if (this.arbitro) this.arbitro.sientaLocal(nombre, color);
    else this.canal?.envia({ t: 'sentarse', nombre, color });
  }

  levantate = () => this.arbitro?.levantaLocal();
  ponCpu = () => this.arbitro?.ponCpu();
  quita = (i: number) => this.arbitro?.quita(i);
  cambiaReglas = (r: Reglas) => this.arbitro?.cambiaReglas(r);
  empieza = () => this.arbitro?.empieza();
  revancha = () => this.arbitro?.revancha();
  reclama = (asiento: number) => this.canal?.envia({ t: 'reclamar', asiento });

  /* ---------- partida ---------- */

  puedeActuar(): boolean {
    return this.esMiTurno() && !this.ocupada() && this.vista()?.version === this.ultima?.version;
  }

  actua(accion: Accion): void {
    if (!this.puedeActuar()) return;
    if (this.arbitro) this.arbitro.actua(accion);
    else this.canal?.envia({ t: 'accion', version: this.ultima!.version, accion });
  }

  /** Solo quien arbitra puede saltarse a alguien que no responde. */
  saltaTurno(): void {
    this.arbitro?.actua({ tipo: 'saltar' });
  }

  esMio(jugador: number): boolean {
    const v = this.ultima;
    if (!v || v.jugadores[jugador]?.cpu) return false;
    return this.modo() === 'local' || jugador === this.miAsiento();
  }

  /** Vuelve al inicio. La partida guardada se puede continuar después. */
  sale(): void {
    this.intento++;
    this.director?.termina();
    if (this.arbitro) this.arbitro.destruye();
    else this.canal?.cierra();
    this.arbitro = this.canal = this.ultima = null;
    this.vista.set(null);
    this.sala.set(null);
    this.miAsiento.set(null);
    this.soloMira.set(false);
    this.conectando.set(false);
    this.reconectando.set(false);
    this.codigoPedido.set(null);
    this.aviso.set(null);
    if (this.mapa()) this.alternaMapa();
    this.modo.set('local');
    this.pagina.set('inicio');
    this.decora(REGLAS);
  }

  /** Por pestaña: así dos pestañas del mismo navegador son dos jugadores y recargar no pierde el sitio. */
  private token(): string {
    let t: string | null = null;
    try {
      t = sessionStorage.getItem(TOKEN);
      if (!t) sessionStorage.setItem(TOKEN, (t = aleatorio()));
    } catch {
      // Sin almacenamiento: vale mientras no se recargue.
    }
    return t ?? (this.tokenSuelto ??= aleatorio());
  }
  private tokenSuelto?: string;
}
