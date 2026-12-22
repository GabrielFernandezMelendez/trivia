import * as T from 'three';
import { BASES, CATEGORIAS } from '../../dominio/categorias';

const N = 90;

export class Confeti {
  readonly malla = new T.InstancedMesh(
    new T.PlaneGeometry(0.22, 0.34),
    new T.MeshBasicMaterial({ side: T.DoubleSide }),
    N,
  );
  private readonly papeles = Array.from({ length: N }, () => ({
    p: new T.Vector3(),
    v: new T.Vector3(),
  }));
  private readonly aux = new T.Object3D();
  private queda = 0;

  constructor() {
    this.malla.frustumCulled = false;
    this.malla.visible = false;
    for (let i = 0; i < N; i++)
      this.malla.setColorAt(i, new T.Color(CATEGORIAS[BASES[i % 6]].color));
  }

  lanza(desde: T.Vector3): void {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    this.queda = 2.6;
    this.malla.visible = true;
    for (const c of this.papeles) {
      const a = Math.random() * Math.PI * 2;
      c.p.copy(desde).y += 2;
      c.v.set(
        Math.cos(a) * (1 + Math.random() * 4),
        6 + Math.random() * 6,
        Math.sin(a) * (1 + Math.random() * 4),
      );
    }
  }

  anima(t: number, dt: number): void {
    if (this.queda <= 0) return;
    this.queda -= dt;
    this.papeles.forEach((c, i) => {
      c.v.y -= dt * 11;
      c.v.multiplyScalar(1 - dt * 0.6);
      c.p.addScaledVector(c.v, dt);
      this.aux.position.copy(c.p);
      this.aux.rotation.set(t * 5 + i, t * 3 + i, 0);
      this.aux.updateMatrix();
      this.malla.setMatrixAt(i, this.aux.matrix);
    });
    this.malla.instanceMatrix.needsUpdate = true;
    if (this.queda <= 0) this.malla.visible = false;
  }
}
