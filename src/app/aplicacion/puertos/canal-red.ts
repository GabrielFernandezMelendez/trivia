import { InjectionToken } from '@angular/core';

export type FalloRed = 'no-existe' | 'ocupado' | 'sin-servicio';

export class ErrorRed extends Error {
  constructor(readonly fallo: FalloRed) {
    super(fallo);
  }
}

/** Conexión en estrella: el anfitrión habla con todos y cada invitado solo con el anfitrión. */
export interface CanalRed {
  /** Abre una sala con ese código. Falla con ErrorRed. */
  abre(codigo: string): Promise<void>;
  /** Entra en una sala ya abierta. Falla con ErrorRed. */
  entra(codigo: string): Promise<void>;
  /** Sin destinatario: a todos (anfitrión) o al anfitrión (invitado). */
  envia(mensaje: unknown, a?: string): void;
  alRecibir(f: (mensaje: unknown, de: string) => void): void;
  alCaer(f: (quien: string) => void): void;
  cierra(): void;
}
export const CREA_CANAL = new InjectionToken<() => CanalRed>('CREA_CANAL');
