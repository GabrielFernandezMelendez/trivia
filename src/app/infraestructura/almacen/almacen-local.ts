import { Almacen } from '../../aplicacion/puertos/almacen';

const PREFIJO = 'isla-trivial:';

export class AlmacenLocal implements Almacen {
  lee<T>(clave: string): T | null {
    try {
      return JSON.parse(localStorage.getItem(PREFIJO + clave) ?? 'null') as T | null;
    } catch {
      return null;
    }
  }

  guarda(clave: string, valor: unknown): void {
    try {
      localStorage.setItem(PREFIJO + clave, JSON.stringify(valor));
    } catch {
      // Sin espacio o en modo privado: se juega igual, solo que sin poder continuar luego.
    }
  }

  borra(clave: string): void {
    try {
      localStorage.removeItem(PREFIJO + clave);
    } catch {
      // Nada que borrar.
    }
  }
}
