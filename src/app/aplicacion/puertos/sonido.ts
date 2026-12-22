import { InjectionToken } from '@angular/core';

export type Efecto = 'dado' | 'bien' | 'mal' | 'quesito' | 'turno';

export interface Sonido {
  silencio: boolean;
  suena(efecto: Efecto): void;
  salto(paso: number): void;
}
export const SONIDO = new InjectionToken<Sonido>('Sonido');
