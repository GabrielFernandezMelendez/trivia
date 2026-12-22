interface Tarea {
  t: number;
  readonly ms: number;
  readonly paso?: (k: number) => void;
  readonly fin: () => void;
}

/** Reloj de las animaciones. Se puede acelerar y cancelar entero sin depender de setTimeout. */
export class Ritmo {
  velocidad = 1;
  private readonly tareas = new Set<Tarea>();

  anima(ms: number, paso?: (k: number) => void): Promise<void> {
    return new Promise((fin) => this.tareas.add({ t: 0, ms, paso, fin }));
  }

  espera(ms: number): Promise<void> {
    return this.anima(ms);
  }

  avanza(segundos: number): void {
    const d = segundos * 1000 * this.velocidad;
    for (const a of [...this.tareas]) {
      a.t += d;
      const k = Math.min(1, a.t / a.ms);
      a.paso?.(k);
      if (k >= 1) {
        this.tareas.delete(a);
        a.fin();
      }
    }
  }

  /** Descarta lo pendiente: esas promesas no se resuelven nunca. */
  cancela(): void {
    this.tareas.clear();
  }
}
