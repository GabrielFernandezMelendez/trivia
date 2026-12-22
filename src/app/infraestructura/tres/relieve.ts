import { Casilla } from '../../dominio/tablero';

/** Altura del suelo de la isla: llana en el centro, ondulada en el anillo y con caída en la orilla. */
export function altura(x: number, z: number): number {
  const r = Math.hypot(x, z);
  const lineal = Math.min(1, Math.max(0, (r - 7) / 15));
  const suave = lineal * lineal * (3 - 2 * lineal);
  const orilla = Math.max(0, r - 32);
  return 1.2 + Math.sin(3 * Math.atan2(z, x) + 0.5) * suave * 1.1 - orilla * orilla * 0.16;
}

export function posicion({ radio, angulo }: Casilla): { x: number; y: number; z: number } {
  const x = Math.cos(angulo) * radio;
  const z = Math.sin(angulo) * radio;
  return { x, y: altura(x, z) + 0.3, z };
}
