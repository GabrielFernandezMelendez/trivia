import * as T from 'three';
import { BASES, CATEGORIAS } from '../../dominio/categorias';
import { COLORES } from '../../dominio/colores';
import { bola, cilindro, mate, pieza, textura } from './herramientas';

const VACIO = new T.Color('#3a3f58');

/** Ficha: un quesito redondo con ojos y pies. Sus huecos se rellenan con los colores ganados. */
export class Ficha {
  readonly grupo = new T.Group();
  readonly cuerpo = new T.Group();
  escala = 1;
  saltando = false;
  private readonly huecos: T.MeshLambertMaterial[];

  constructor(color: number, numero: number) {
    const { color: tono, tinta } = COLORES[color];
    const c = this.cuerpo;
    this.grupo.add(c);
    pieza(cilindro(0.86, 0.86, 0.5, 36), tono, 0, 1.12, 0, c).rotation.x = Math.PI / 2;
    this.huecos = BASES.map((_, s) => {
      const m = new T.MeshLambertMaterial({ color: VACIO, side: T.DoubleSide });
      for (const cara of [1, -1]) {
        const g = new T.CircleGeometry(0.68, 10, (s * Math.PI) / 3 + 0.05, Math.PI / 3 - 0.1);
        const q = new T.Mesh(g, m);
        q.position.set(0, 1.12, cara * 0.262);
        if (cara < 0) q.rotation.y = Math.PI;
        c.add(q);
      }
      return m;
    });
    for (const lado of [-1, 1]) {
      pieza(bola(0.25, 12), '#ffffff', lado * 0.32, 1.98, 0.1, c);
      pieza(bola(0.12, 10), '#1d2440', lado * 0.3, 2, 0.29, c);
      pieza(bola(0.27, 12), mate(tono), lado * 0.36, 0.18, 0.1, c).scale.set(1, 0.7, 1.35);
    }
    const map = textura(128, 128, (g) => {
      g.fillStyle = tono;
      g.strokeStyle = '#fff';
      g.lineWidth = 9;
      g.beginPath();
      g.arc(64, 64, 54, 0, 7);
      g.fill();
      g.stroke();
      g.fillStyle = tinta;
      g.font = '400 68px "Lilita One", Arial';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(String(numero), 64, 69);
    });
    const dorsal = new T.Sprite(new T.SpriteMaterial({ map }));
    dorsal.position.y = 2.85;
    dorsal.scale.setScalar(0.85);
    this.grupo.add(dorsal);
  }

  quesitos(sectores: readonly number[]): void {
    this.huecos.forEach((m, s) =>
      m.color.set(sectores.includes(s) ? CATEGORIAS[BASES[s]].color : VACIO),
    );
  }

  anima(t: number, dt: number, giro: number, fase: number): void {
    this.grupo.rotation.y = giro;
    const s = this.grupo.scale.x;
    this.grupo.scale.setScalar(s + (this.escala - s) * Math.min(1, dt * 8));
    if (this.saltando) return;
    this.cuerpo.position.y = Math.abs(Math.sin(t * 2.4 + fase)) * 0.07;
    this.cuerpo.rotation.z = Math.sin(t * 2.4 + fase) * 0.04;
  }
}
