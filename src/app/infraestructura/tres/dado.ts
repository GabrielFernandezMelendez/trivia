import * as T from 'three';
import { caja, textura } from './herramientas';

/** Valor de cada cara del cubo en el orden de Three.js: +x, -x, +y, -y, +z, -z. */
const VALORES = [3, 4, 1, 6, 2, 5];
const NORMALES = [
  [1, 0, 0],
  [-1, 0, 0],
  [0, 1, 0],
  [0, -1, 0],
  [0, 0, 1],
  [0, 0, -1],
].map(([x, y, z]) => new T.Vector3(x, y, z));
const PUNTOS: Readonly<Record<number, readonly (readonly [number, number])[]>> = {
  1: [[2, 2]],
  2: [
    [1, 1],
    [3, 3],
  ],
  3: [
    [1, 1],
    [2, 2],
    [3, 3],
  ],
  4: [
    [1, 1],
    [1, 3],
    [3, 1],
    [3, 3],
  ],
  5: [
    [1, 1],
    [1, 3],
    [3, 1],
    [3, 3],
    [2, 2],
  ],
  6: [
    [1, 1],
    [1, 2],
    [1, 3],
    [3, 1],
    [3, 2],
    [3, 3],
  ],
};

export class Dado {
  readonly grupo = new T.Group();
  girando = false;
  private readonly cubo: T.Mesh;

  constructor() {
    this.cubo = new T.Mesh(
      caja(1.5, 1.5, 1.5),
      VALORES.map((v) => new T.MeshLambertMaterial({ map: textura(128, 128, (g) => cara(g, v)) })),
    );
    this.cubo.castShadow = true;
    this.grupo.add(this.cubo);
    this.grupo.visible = false;
  }

  /** Se detiene enseñando ese valor a la cámara. */
  para(valor: number): void {
    this.girando = false;
    const normal = NORMALES[VALORES.indexOf(valor)];
    this.cubo.quaternion.setFromUnitVectors(normal, new T.Vector3(0, 0, 1));
  }

  anima(dt: number): void {
    if (!this.girando) return;
    this.cubo.rotation.x += dt * 13;
    this.cubo.rotation.y += dt * 9;
  }
}

function cara(g: CanvasRenderingContext2D, valor: number): void {
  g.fillStyle = '#e8303f';
  g.fillRect(0, 0, 128, 128);
  g.fillStyle = '#fff';
  g.beginPath();
  g.roundRect(8, 8, 112, 112, 18);
  g.fill();
  g.fillStyle = valor === 1 ? '#e8303f' : '#1d2440';
  for (const [x, y] of PUNTOS[valor]) {
    g.beginPath();
    g.arc(x * 32, y * 32, valor === 1 ? 20 : 12, 0, 7);
    g.fill();
  }
}
