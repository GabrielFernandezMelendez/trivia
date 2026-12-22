import { Efecto, Sonido } from '../../aplicacion/puertos/sonido';

type Nota = readonly [frecuencia: number, duracion: number, tipo: OscillatorType, retraso: number];

const EFECTOS: Readonly<Record<Efecto, readonly Nota[]>> = {
  dado: [
    [200, 0.08, 'square', 0],
    [700, 0.2, 'triangle', 0.06],
  ],
  bien: [523, 659, 784].map((f, i) => [f, 0.2, 'triangle', i * 0.09]),
  mal: [260, 196].map((f, i) => [f, 0.28, 'triangle', i * 0.16]),
  quesito: [523, 659, 784, 1047, 1319].map((f, i) => [f, 0.28, 'triangle', i * 0.1]),
  turno: [440, 660].map((f, i) => [f, 0.14, 'triangle', i * 0.1]),
};

/** Efectos sintetizados: no hay que descargar audio ni gestionar licencias. */
export class SonidoWeb implements Sonido {
  silencio = false;
  private audio?: AudioContext;

  suena(efecto: Efecto): void {
    EFECTOS[efecto].forEach((n) => this.nota(...n));
  }

  salto(paso: number): void {
    this.nota(380 + paso * 45, 0.1, 'triangle', 0);
  }

  private nota(frecuencia: number, duracion: number, tipo: OscillatorType, retraso: number): void {
    if (this.silencio || document.hidden) return;
    try {
      const a = (this.audio ??= new AudioContext());
      const o = a.createOscillator();
      const g = a.createGain();
      const t = a.currentTime + retraso;
      o.type = tipo;
      o.frequency.value = frecuencia;
      g.gain.setValueAtTime(0.12, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + duracion);
      o.connect(g).connect(a.destination);
      o.start(t);
      o.stop(t + duracion);
    } catch {
      this.silencio = true;
    }
  }
}
