import { InjectionToken } from '@angular/core';

/** Guarda datos en este navegador. Puede fallar (modo privado): entonces lee null. */
export interface Almacen {
  lee<T>(clave: string): T | null;
  guarda(clave: string, valor: unknown): void;
  borra(clave: string): void;
}
export const ALMACEN = new InjectionToken<Almacen>('Almacen');
