import { colorSector, nombreSector } from '../dominio/categorias';
import { COLORES } from '../dominio/colores';
import { VistaPartida, completo } from '../dominio/partida';
import { TABLERO } from '../dominio/tablero';
import { Escenario } from './puertos/escenario';
import { Sonido } from './puertos/sonido';

export interface Cartel {
  readonly texto: string;
  readonly color: string;
  readonly tinta: string;
}

export interface Pantalla {
  /** Estado que ya se puede enseñar en la interfaz. */
  muestra(v: VistaPartida): void;
  ocupada(si: boolean): void;
  cartel(c: Cartel | null): void;
  numero(n: number | null): void;
  esMio(jugador: number): boolean;
  /** Se ha terminado de animar y no queda nada en la cola. */
  listo(version: number): void;
}

/** Traduce cada cambio de estado en animaciones, una detrás de otra. */
export class Director {
  /** Velocidad de los turnos de la CPU. */
  velocidadCpu = 1;
  private readonly cola: VistaPartida[] = [];
  private visto: VistaPartida | null = null;
  private trabajando = false;
  private epoca = 0;

  constructor(
    private readonly escena: Escenario,
    private readonly sonido: Sonido,
    private readonly pantalla: Pantalla,
  ) {}

  recibe(v: VistaPartida): void {
    this.cola.push(v);
    if (!this.trabajando) void this.trabaja();
    else this.ajustaRitmo(v);
  }

  /** Deja el escenario como en la portada. */
  termina(): void {
    this.epoca++;
    this.cola.length = 0;
    this.visto = null;
    this.trabajando = false;
    const { escena, pantalla } = this;
    escena.ritmo.cancela();
    escena.sigue(null);
    escena.creaFichas([]);
    escena.destinos([]);
    escena.muestraDado(false);
    escena.encuadra('portada');
    pantalla.cartel(null);
    pantalla.numero(null);
    pantalla.ocupada(false);
  }

  private async trabaja(): Promise<void> {
    const epoca = this.epoca;
    this.trabajando = true;
    let v: VistaPartida | undefined;
    while ((v = this.cola.shift())) {
      this.ajustaRitmo(v);
      await this.anima(this.visto, v);
      if (epoca !== this.epoca) return;
      this.visto = v;
    }
    this.trabajando = false;
    this.pantalla.listo(this.visto!.version);
  }

  /** Quien va retrasado respecto al anfitrión acelera hasta alcanzarlo. */
  private ajustaRitmo(v: VistaPartida): void {
    const cpu = v.jugadores[v.turno].cpu ? this.velocidadCpu : 1;
    this.escena.ritmo.velocidad = cpu * Math.min(6, 1 + this.cola.length * 1.5);
  }

  private async anima(antes: VistaPartida | null, v: VistaPartida): Promise<void> {
    const { escena, sonido, pantalla } = this;
    const casillas = v.jugadores.map((j) => j.casilla);
    const quien = v.jugadores[v.turno];

    if (v.fase === 'resultado' && antes?.fase === 'pregunta') {
      sonido.suena(v.resultado!.acierto ? 'bien' : 'mal');
      this.pintaQuesitos(v);
      pantalla.muestra(v);
      return;
    }

    pantalla.ocupada(true);
    escena.destinos([]);
    escena.realza(null);

    const seguido = antes !== null && v.version === antes.version + 1;
    if (!seguido) {
      // Primera imagen o recuperación tras una desconexión: se coloca todo sin animar.
      escena.creaFichas(v.jugadores.map((j) => j.color));
      this.pintaQuesitos(v);
      escena.muestraDado(false);
      escena.coloca(casillas, v.turno, true);
      escena.centraCamara();
      escena.sigue(v.turno);
      escena.encuadra('ficha');
      pantalla.muestra(v);
      if (v.fase !== 'fin') await this.anunciaTurno(v);
    } else {
      if (v.fase === 'destino') await this.tirada(v);
      if (v.camino.length) await this.recorrido(v, casillas);
      if (antes.fase === 'resultado' && antes.resultado!.acierto && antes.pregunta!.premio)
        await this.celebra(antes);
      if (v.turno !== antes.turno) {
        escena.muestraDado(false);
        escena.sigue(v.turno);
        escena.coloca(casillas, v.turno, false);
        escena.encuadra('ficha');
        pantalla.muestra(v);
        await this.anunciaTurno(v);
      } else if (v.fase === 'dado' && antes.fase === 'destino') {
        await this.cartel('¡Tira otra vez!', '#ffffff', '#1d2440', 900);
      }
      if (v.pregunta?.final) await this.cartel('¡Pregunta final!', '#e8303f', '#ffffff', 1300);
    }

    switch (v.fase) {
      case 'dado':
        escena.encuadra('ficha');
        escena.muestraDado(true);
        break;
      case 'destino':
        escena.encuadra('elegir', v.dado!);
        escena.destinos(v.destinos.map((d) => d.casilla));
        break;
      case 'pregunta':
      case 'resultado':
        escena.encuadra('pregunta');
        break;
      case 'categoria':
        escena.encuadra('ficha');
        break;
      case 'fin':
        escena.sigue(v.ganador);
        escena.encuadra('pregunta');
        escena.confeti(v.ganador!);
        sonido.suena('quesito');
    }
    pantalla.muestra(v);
    pantalla.ocupada(false);
    if (v.fase === 'dado' && pantalla.esMio(quien.id)) sonido.suena('turno');
  }

  private async tirada(v: VistaPartida): Promise<void> {
    await this.escena.tira(v.turno, v.dado!);
    this.sonido.suena('dado');
    this.pantalla.numero(v.dado);
    await this.escena.ritmo.espera(750);
    this.pantalla.numero(null);
    this.escena.muestraDado(false);
  }

  private async recorrido(v: VistaPartida, casillas: readonly number[]): Promise<void> {
    this.escena.encuadra('ficha');
    for (const [i, casilla] of v.camino.entries()) {
      this.sonido.salto(i);
      await this.escena.salta(v.turno, casilla);
    }
    this.escena.coloca(casillas, v.turno, false);
    await this.escena.ritmo.espera(TABLERO[v.camino.at(-1)!].tipo === 'sede' ? 450 : 250);
  }

  private async celebra(v: VistaPartida): Promise<void> {
    const { sector } = v.pregunta!;
    const { color, tinta } = colorSector(sector);
    this.escena.encuadra('ficha');
    this.escena.confeti(v.turno);
    this.sonido.suena('quesito');
    const texto = completo(v.jugadores[v.turno], v.reglas)
      ? '¡Completo! Vuelve al centro'
      : `¡Quesito de ${nombreSector(sector, v.reglas.cambia)}!`;
    await this.cartel(texto, color, tinta, 1700);
  }

  private anunciaTurno(v: VistaPartida): Promise<void> {
    const j = v.jugadores[v.turno];
    const { color, tinta } = COLORES[j.color];
    const texto = this.pantalla.esMio(j.id) ? `¡Te toca, ${j.nombre}!` : `Turno de ${j.nombre}`;
    return this.cartel(texto, color, tinta, 1200);
  }

  private async cartel(texto: string, color: string, tinta: string, ms: number): Promise<void> {
    this.pantalla.cartel({ texto, color, tinta });
    await this.escena.ritmo.espera(ms);
    this.pantalla.cartel(null);
  }

  private pintaQuesitos(v: VistaPartida): void {
    v.jugadores.forEach((j, i) => this.escena.quesitos(i, j.quesitos));
  }
}
