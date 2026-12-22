import type { DataConnection, Peer, PeerOptions } from 'peerjs';
import { CanalRed, ErrorRed, FalloRed } from '../../aplicacion/puertos/canal-red';

const PREFIJO = 'isla-del-trivial-';
const LATIDO = '♥';
const MS_LATIDO = 4000;
const MS_SILENCIO = 14_000;
const MS_ESPERA = 20_000;

/**
 * Salas con WebRTC: los navegadores se conectan directamente entre sí.
 * El servidor de PeerJS solo los presenta; por él no pasa la partida.
 */
export class CanalPeer implements CanalRed {
  private peer?: Peer;
  private readonly conexiones = new Map<string, { con: DataConnection; visto: number }>();
  private recibe: (m: unknown, de: string) => void = () => {};
  private cae: (quien: string) => void = () => {};
  private pulso?: ReturnType<typeof setInterval>;
  private cerrado = false;

  constructor(private readonly opciones: () => Promise<PeerOptions>) {}

  alRecibir(f: (m: unknown, de: string) => void): void {
    this.recibe = f;
  }

  alCaer(f: (quien: string) => void): void {
    this.cae = f;
  }

  async abre(codigo: string): Promise<void> {
    const peer = await this.presenta(PREFIJO + codigo);
    peer.on('connection', (con) => con.on('open', () => this.registra(con)));
    this.late();
  }

  async entra(codigo: string): Promise<void> {
    const peer = this.peer?.open ? this.peer : await this.presenta();
    await new Promise<void>((bien, mal) => {
      const falla = (f: FalloRed) => {
        clearTimeout(tope);
        peer.off('error', alFallar);
        mal(new ErrorRed(f));
      };
      const alFallar = (e: { type: string }) =>
        falla(e.type === 'peer-unavailable' ? 'no-existe' : 'sin-servicio');
      const tope = setTimeout(() => falla('sin-servicio'), MS_ESPERA);
      peer.on('error', alFallar);
      const con = peer.connect(PREFIJO + codigo, { reliable: true, serialization: 'json' });
      con.on('open', () => {
        clearTimeout(tope);
        peer.off('error', alFallar);
        this.registra(con);
        bien();
      });
    });
    this.late();
  }

  envia(mensaje: unknown, a?: string): void {
    for (const [id, { con }] of this.conexiones)
      if ((a === undefined || a === id) && con.open) void con.send(mensaje);
  }

  cierra(): void {
    this.cerrado = true;
    clearInterval(this.pulso);
    // Un respiro para que salga el último mensaje antes de cortar.
    const peer = this.peer;
    setTimeout(() => peer?.destroy(), 300);
    this.conexiones.clear();
  }

  private async presenta(id?: string): Promise<Peer> {
    // PeerJS solo se descarga al jugar en línea.
    const [{ Peer }, opciones] = await Promise.all([import('peerjs'), this.opciones()]);
    this.peer?.destroy();
    const peer = id ? new Peer(id, opciones) : new Peer(opciones);
    this.peer = peer;
    await new Promise<void>((bien, mal) => {
      const tope = setTimeout(() => mal(new ErrorRed('sin-servicio')), MS_ESPERA);
      peer.once('open', () => {
        clearTimeout(tope);
        bien();
      });
      peer.once('error', (e: { type: string }) => {
        clearTimeout(tope);
        mal(new ErrorRed(e.type === 'unavailable-id' ? 'ocupado' : 'sin-servicio'));
      });
    }).catch((e: unknown) => {
      peer.destroy();
      throw e;
    });
    // Sin oyente, PeerJS solo registra los errores posteriores en la consola.
    peer.on('error', () => {});
    // Si se pierde el servidor, la partida sigue; se vuelve a él para admitir a más gente.
    peer.on('disconnected', () =>
      setTimeout(
        () => !this.cerrado && !peer.destroyed && peer.disconnected && peer.reconnect(),
        3000,
      ),
    );
    return peer;
  }

  private registra(con: DataConnection): void {
    const id = con.connectionId;
    this.conexiones.set(id, { con, visto: Date.now() });
    con.on('data', (m) => {
      const c = this.conexiones.get(id);
      if (!c) return;
      c.visto = Date.now();
      if (m !== LATIDO) this.recibe(m, id);
    });
    con.on('close', () => this.pierde(id));
    con.on('error', () => this.pierde(id));
  }

  private pierde(id: string): void {
    const c = this.conexiones.get(id);
    if (!c || !this.conexiones.delete(id)) return;
    c.con.close();
    if (!this.cerrado) this.cae(id);
  }

  /** WebRTC no avisa de que un móvil se ha apagado: se detecta por falta de latidos. */
  private late(): void {
    clearInterval(this.pulso);
    this.pulso = setInterval(() => {
      const limite = Date.now() - MS_SILENCIO;
      for (const [id, c] of [...this.conexiones]) {
        if (c.visto < limite) this.pierde(id);
        else if (c.con.open) void c.con.send(LATIDO);
      }
    }, MS_LATIDO);
  }
}
