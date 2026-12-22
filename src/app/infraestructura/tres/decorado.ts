import * as T from 'three';
import { ClaveCategoria } from '../../dominio/categorias';
import { bola, caja, cilindro, cono, pieza, textura } from './herramientas';
import { altura } from './relieve';

type Conjunto = (g: T.Group) => void;

/** Dos conjuntos de decorado por categoría: uno a cada lado de su camino. */
export const DECORADO: Readonly<Record<ClaveCategoria, readonly [Conjunto, Conjunto]>> = {
  geo: [
    (g: T.Group) => {
      pieza(cilindro(1.3, 1.6, 0.4), '#8a5a33', 0, 0.3, 0, g);
      pieza(cilindro(0.16, 0.16, 1.2, 8), '#d9a441', 0, 1, 0, g);
      const w = pieza(bola(1.75, 28), '#2c8fe0', 0, 3.2, 0, g);
      [
        [0.9, 0.7, 1.2, 0.9],
        [-1, 0.2, 1.25, 1],
        [0.3, -1, 1.35, 0.7],
        [-0.4, 1.3, -1, 0.9],
        [1.2, -0.3, -1.1, 0.8],
      ].forEach((p) => {
        const b = pieza(bola(p[3], 10), '#5cc25a', p[0], p[1], p[2], w);
        b.scale.set(1, 0.8, 0.5);
        b.lookAt(w.localToWorld(new T.Vector3(p[0] * 2, p[1] * 2, p[2] * 2)));
        b.position.setLength(1.42);
      });
      const a = pieza(
        new T.TorusGeometry(2.1, 0.1, 8, 40, Math.PI * 1.15),
        '#d9a441',
        0,
        3.2,
        0,
        g,
      );
      a.rotation.z = -Math.PI * 0.5;
    },
    (g: T.Group) => {
      [
        [0, 0, 2.4, 4.6],
        [-1.9, 0.5, 1.6, 3],
        [1.8, 0.7, 1.5, 2.6],
      ].forEach((p) => {
        pieza(cono(p[2], p[3], 7), '#8b93a8', p[0], p[3] / 2, p[1], g);
        pieza(cono(p[2] * 0.42, p[3] * 0.4, 7), '#ffffff', p[0], p[3] * 0.815, p[1], g);
      });
    },
  ],
  esp: [
    (g: T.Group) => {
      pieza(caja(5, 0.6, 3.4), '#7b3d1f', 0, 0.4, 0, g);
      pieza(caja(5, 3.6, 0.2), '#2b2350', 0, 2.4, -1.5, g);
      [-2, 2].forEach((x) => {
        for (let i = 0; i < 3; i++)
          pieza(cilindro(0.26, 0.3, 3.4, 10), '#d3213a', x + (x > 0 ? -i : i) * 0.42, 2.4, -1.2, g);
      });
      pieza(caja(5.4, 0.7, 0.5), '#f4b92e', 0, 4.3, -1.2, g);
      for (let i = 0; i < 6; i++)
        pieza(
          bola(0.14, 8),
          new T.MeshBasicMaterial({ color: '#fff6c2' }),
          -2 + i * 0.8,
          4.3,
          -0.9,
          g,
        );
      pieza(cilindro(0.05, 0.05, 1.2, 6), '#ccc', 0, 1.3, 0.2, g);
      pieza(bola(0.2, 10), '#333', 0, 1.95, 0.2, g);
    },
    (g: T.Group) => {
      pieza(caja(3.4, 2.2, 0.3), '#23232b', -0.4, 1.5, 0, g).rotation.y = 0.15;
      const t = pieza(caja(3.4, 0.45, 0.3), '#ffffff', -0.35, 3.05, 0, g);
      t.rotation.set(0, 0.15, 0.22);
      for (let i = 0; i < 4; i++) {
        const b = pieza(caja(0.4, 0.46, 0.32), '#23232b', -1.2 + i * 0.85, 0, 0, t);
        b.position.y = 0;
      }
      pieza(cilindro(0.95, 0.7, 1.7, 14), '#e8303f', 2.1, 0.9, 1, g);
      for (let i = 0; i < 9; i++)
        pieza(
          bola(0.33, 8),
          '#fff3c4',
          2.1 + Math.cos(i * 2.2) * 0.6,
          1.85 + (i % 3) * 0.18,
          1 + Math.sin(i * 2.2) * 0.6,
          g,
        );
    },
  ],
  his: [
    (g: T.Group) => {
      [2.8, 2.5, 2.2].forEach((r, i) =>
        pieza(caja(r * 2, 0.3, r * 1.4), '#f4ecd8', 0, 0.25 + i * 0.3, 0, g),
      );
      for (let i = 0; i < 4; i++)
        [-1, 1].forEach((z) =>
          pieza(cilindro(0.24, 0.28, 2.2, 12), '#fffaf0', -1.65 + i * 1.1, 2.1, z * 1.1, g),
        );
      pieza(caja(4.3, 0.35, 3), '#f4ecd8', 0, 3.35, 0, g);
      const s = new T.Shape();
      s.moveTo(-2.3, 0);
      s.lineTo(2.3, 0);
      s.lineTo(0, 1.2);
      pieza(
        new T.ExtrudeGeometry(s, { depth: 3, bevelEnabled: false }),
        '#d9643a',
        0,
        3.5,
        -1.5,
        g,
      );
    },
    (g: T.Group) => {
      [
        [-1.8, 0],
        [1.8, 0],
      ].forEach((p) => {
        pieza(cilindro(0.85, 0.95, 3.4, 14), '#c9c0ae', p[0], 1.7, p[1], g);
        pieza(cono(1.1, 1.5, 14), '#b8322f', p[0], 4.1, p[1], g);
      });
      pieza(caja(3, 2.2, 0.9), '#d8d0be', 0, 1.1, 0, g);
      for (let i = 0; i < 5; i++)
        pieza(caja(0.36, 0.4, 0.9), '#d8d0be', -1.1 + i * 0.55, 2.4, 0, g);
      pieza(caja(0.9, 1.3, 0.1), '#6b4226', 0, 0.75, 0.46, g);
    },
  ],
  art: [
    (g: T.Group) => {
      [-1, 1].forEach((x) => {
        pieza(cilindro(0.09, 0.09, 4.4, 8), '#8a5a33', x, 2.1, 0.1, g).rotation.z = x * -0.14;
      });
      pieza(cilindro(0.09, 0.09, 4.2, 8), '#8a5a33', 0, 2, -0.8, g).rotation.x = 0.3;
      pieza(caja(2.6, 0.15, 0.5), '#8a5a33', 0, 1.4, 0.35, g);
      const c = pieza(caja(3, 2.4, 0.12), '#fff', 0, 2.75, 0.3, g);
      c.material = new T.MeshLambertMaterial({
        map: textura(256, 200, (x) => {
          x.fillStyle = '#ffcf5c';
          x.fillRect(0, 0, 256, 200);
          x.fillStyle = '#e8503f';
          x.beginPath();
          x.arc(180, 70, 34, 0, 7);
          x.fill();
          x.fillStyle = '#2a7f8e';
          x.beginPath();
          x.moveTo(0, 200);
          x.lineTo(0, 130);
          x.quadraticCurveTo(80, 70, 150, 130);
          x.quadraticCurveTo(210, 160, 256, 110);
          x.lineTo(256, 200);
          x.fill();
        }),
      });
    },
    (g: T.Group) => {
      ['#e8303f', '#f7c51e', '#1f86dc'].forEach((c, i) => {
        const x = (i - 1) * 1.4,
          h = 2.8 + i * 0.5;
        pieza(cilindro(0.42, 0.42, h, 6), c, x, h / 2, 0, g);
        pieza(cono(0.42, 0.8, 6), '#f0cfa0', x, h + 0.4, 0, g);
        pieza(cono(0.17, 0.34, 6), c, x, h + 0.66, 0, g);
      });
      pieza(caja(2.2, 0.4, 1.6), '#7b3fb0', 0, 0.3, 1.5, g);
    },
  ],
  tut: [
    (g: T.Group) => {
      pieza(caja(4.6, 0.28, 3), '#c4cad6', 0, 0.4, 0.8, g);
      pieza(caja(3.9, 0.06, 1.4), '#4b5268', 0, 0.56, 0.5, g);
      const p = new T.Group();
      p.position.set(0, 0.5, -0.7);
      p.rotation.x = -0.18;
      g.add(p);
      pieza(caja(4.6, 3.1, 0.2), '#c4cad6', 0, 1.6, 0, p);
      const s = new T.Mesh(
        new T.PlaneGeometry(4.2, 2.7),
        new T.MeshBasicMaterial({
          map: textura(512, 330, (x) => {
            x.fillStyle = '#fff';
            x.fillRect(0, 0, 512, 330);
            x.fillStyle = '#f47d20';
            x.fillRect(0, 0, 512, 62);
            x.fillStyle = '#fff';
            x.font = '700 34px Nunito,Arial';
            x.fillText('Aula virtual', 22, 43);
            x.fillStyle = '#e9edf6';
            x.fillRect(0, 62, 130, 268);
            ['Foro', 'Tareas', 'Notas'].forEach((t, i) => {
              x.fillStyle = '#1d2440';
              x.font = '700 24px Nunito,Arial';
              x.fillText(t, 18, 110 + i * 48);
            });
            ['#1f86dc', '#2fa548', '#ee4f97', '#8a4cc4'].forEach((c, i) => {
              x.fillStyle = c;
              x.fillRect(152 + (i % 2) * 176, 84 + (i >> 1) * 118, 160, 100);
            });
          }),
        }),
      );
      s.position.set(0, 1.6, 0.11);
      p.add(s);
    },
    (g: T.Group) => {
      (
        [
          ['#e8303f', 3, 0.1],
          ['#1f86dc', 2.7, -0.15],
          ['#2fa548', 2.5, 0.2],
          ['#f7c51e', 2.2, -0.05],
        ] as const
      ).forEach((b, i) => {
        const y = 0.45 + i * 0.62,
          m = pieza(caja(b[1], 0.56, 2), b[0], 0, y, 0, g);
        m.rotation.y = b[2];
        pieza(caja(b[1] - 0.15, 0.4, 1.96), '#fffaf0', 0.1, 0, 0.06, m);
      });
      const y = 2.95;
      pieza(cilindro(0.85, 0.95, 0.6, 18), '#23232b', 0, y, 0, g);
      const t = pieza(caja(2.6, 0.13, 2.6), '#23232b', 0, y + 0.35, 0, g);
      t.rotation.y = 0.7;
      pieza(cilindro(0.04, 0.04, 1.1, 6), '#f7c51e', 1.35, y - 0.15, 0.5, g);
      pieza(cono(0.17, 0.5, 8), '#f7c51e', 1.35, y - 0.8, 0.5, g);
    },
  ],
  cie: [
    (g: T.Group) => {
      const v = new T.MeshLambertMaterial({ color: '#dff5ff', transparent: true, opacity: 0.45 });
      pieza(cono(2, 3.4, 24), '#35c46b', 0, 1.35, 0, g).scale.set(0.93, 0.55, 0.93);
      const f = pieza(cilindro(0.5, 2, 2.9, 24), v, 0, 1.6, 0, g);
      f.castShadow = false;
      pieza(cilindro(0.5, 0.5, 1.1, 18), v, 0, 3.55, 0, g).castShadow = false;
      pieza(cilindro(0.65, 0.65, 0.18, 18), '#ffffff', 0, 4.15, 0, g);
      [
        [0.2, 4.7, 0.25],
        [-0.3, 5.2, 0.33],
        [0.25, 5.8, 0.2],
      ].forEach((b) => pieza(bola(b[2], 12), '#7be09a', b[0], b[1], 0, g));
    },
    (g: T.Group) => {
      pieza(cilindro(0.85, 1, 2.8, 18), '#ffffff', 0, 2.2, 0, g);
      pieza(cono(0.86, 1.5, 18), '#e8303f', 0, 4.35, 0, g);
      pieza(cilindro(0.88, 0.92, 0.35, 18), '#e8303f', 0, 1.5, 0, g);
      const o = pieza(cilindro(0.4, 0.4, 0.12, 18), '#2c8fe0', 0, 2.8, 0.84, g);
      o.rotation.x = Math.PI / 2;
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * 6.283 + 0.5,
          f = pieza(caja(0.16, 1.3, 1), '#1f86dc', Math.sin(a) * 1.25, 1, Math.cos(a) * 1.25, g);
        f.rotation.y = a;
      }
      pieza(cilindro(2, 2.2, 0.3, 20), '#8b93a8', 0, 0.2, 0, g);
    },
  ],
  dep: [
    (g: T.Group) => {
      [
        [0, 1.7],
        [-1.6, 1.15],
        [1.6, 0.8],
      ].forEach((p, i) =>
        pieza(
          caja(1.5, p[1], 1.6),
          ['#f7c51e', '#cfd5df', '#cd8747'][i],
          p[0],
          p[1] / 2 + 0.1,
          0,
          g,
        ),
      );
      pieza(cilindro(0.4, 0.5, 0.25, 14), '#8a5a33', 0, 1.95, 0, g);
      pieza(cilindro(0.1, 0.2, 0.6, 10), '#f4b92e', 0, 2.35, 0, g);
      pieza(cilindro(0.85, 0.3, 1.2, 18), '#f4b92e', 0, 3.2, 0, g);
      [-1, 1].forEach((x) =>
        pieza(new T.TorusGeometry(0.4, 0.09, 8, 18), '#f4b92e', x * 0.85, 3.3, 0, g),
      );
    },
    (g: T.Group) => {
      pieza(cilindro(0.13, 0.16, 4.2, 10), '#8b93a8', 0, 2.1, -0.9, g);
      pieza(caja(2.8, 1.8, 0.15), '#ffffff', 0, 4, -0.7, g);
      pieza(caja(1, 0.7, 0.17), '#e8303f', 0, 3.75, -0.68, g);
      const a = pieza(new T.TorusGeometry(0.6, 0.08, 8, 22), '#e8503f', 0, 3.4, 0, g);
      a.rotation.x = Math.PI / 2;
      const b = pieza(bola(0.85, 20), '#f0802b', 1.4, 0.85, 0.9, g);
      [0, 1].forEach((i) => {
        const t = pieza(new T.TorusGeometry(0.855, 0.03, 6, 30), '#23232b', 0, 0, 0, b);
        t.rotation.y = (i * Math.PI) / 2;
      });
    },
  ],
};

export function arbol(temas: T.Object3D, x: number, z: number, k: number, i: number): void {
  const g = new T.Group();
  g.position.set(x, altura(x, z), z);
  g.scale.setScalar(k);
  pieza(cilindro(0.18, 0.26, 1, 8), '#8a5a33', 0, 0.4, 0, g);
  const c = ['#3f9e4d', '#57b356', '#2f8a56'][i % 3];
  if (i % 4 === 3) {
    pieza(cono(1.05, 1.7, 10), c, 0, 1.5, 0, g);
    pieza(cono(0.8, 1.4, 10), c, 0, 2.3, 0, g);
  } else {
    pieza(bola(1.05, 12), c, 0, 1.65, 0, g);
    pieza(bola(0.7, 10), c, 0.55, 2.25, 0.2, g);
  }
  temas.add(g);
}
