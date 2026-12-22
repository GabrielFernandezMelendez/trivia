import * as T from 'three';
import { Icono, ICONOS } from '../../compartido/iconos';
import { BASES, CATEGORIAS, ClaveBase, ClaveCategoria } from '../../dominio/categorias';
import { RADIO_ANILLO, TABLERO } from '../../dominio/tablero';
import { DECORADO, arbol } from './decorado';
import { bola, cilindro, mate, pieza, textura, vacia } from './herramientas';
import { altura, posicion } from './relieve';

const SUELO: Readonly<Record<ClaveBase, string>> = {
  geo: '#86c9f2',
  esp: '#f8abcd',
  his: '#f7de85',
  art: '#c9a9e8',
  cie: '#96d892',
  dep: '#fabf85',
};
const TINTA = '#1d2440';
const VUELTA = Math.PI * 2;

/** Suelo, mar, casillas y decorado. */
export class Isla {
  readonly grupo = new T.Group();
  private readonly casillas = new T.Group();
  private readonly temas = new T.Group();
  private readonly quesos: T.Group[] = [];
  private readonly nubes: T.Group[] = [];
  private readonly espuma: T.Mesh[] = [];

  constructor() {
    this.cielo();
    this.suelo();
    this.grupo.add(this.casillas, this.temas);
  }

  monta(contenidos: readonly ClaveCategoria[]): void {
    vacia(this.casillas);
    vacia(this.temas);
    this.quesos.length = 0;
    this.ponCasillas(contenidos);
    contenidos.forEach((clave, s) =>
      [-1, 1].forEach((lado, i) => {
        const a = (s / 6) * VUELTA + lado * 0.275;
        const [x, z] = [Math.cos(a) * 18.4, Math.sin(a) * 18.4];
        const g = new T.Group();
        g.position.set(x, altura(x, z) - 0.1, z);
        g.rotation.y = -a + Math.PI / 2;
        DECORADO[clave][i](g);
        this.temas.add(g);
      }),
    );
    this.arbolado();
  }

  anima(t: number, dt: number): void {
    this.quesos.forEach((q, i) => (q.rotation.y = t * 0.7 + i));
    const eje = new T.Vector3(0, 1, 0);
    this.nubes.forEach((n) => n.position.applyAxisAngle(eje, dt * 0.006));
    this.espuma.forEach((e, i) => e.scale.setScalar(1 + Math.sin(t * 0.9 + i) * 0.012));
  }

  private cielo(): void {
    const map = textura(4, 256, (g) => {
      const d = g.createLinearGradient(0, 0, 0, 256);
      d.addColorStop(0, '#3aa9e6');
      d.addColorStop(0.5, '#d6f3fd');
      d.addColorStop(1, '#d6f3fd');
      g.fillStyle = d;
      g.fillRect(0, 0, 4, 256);
    });
    this.grupo.add(
      new T.Mesh(
        new T.SphereGeometry(200, 24, 12),
        new T.MeshBasicMaterial({ side: T.BackSide, fog: false, depthWrite: false, map }),
      ),
    );
    const mar = new T.Mesh(new T.CircleGeometry(200, 60), mate('#1ba7c4'));
    mar.rotation.x = -Math.PI / 2;
    mar.position.y = -0.9;
    this.grupo.add(mar);
    [37.4, 39.2].forEach((r, i) => {
      const m = new T.Mesh(
        new T.RingGeometry(r, r + 0.5 - i * 0.2, 90),
        new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0.6 - i * 0.25 }),
      );
      m.rotation.x = -Math.PI / 2;
      m.position.y = -0.85;
      this.espuma.push(m);
      this.grupo.add(m);
    });
    const blanco = new T.MeshLambertMaterial({
      color: '#fff',
      emissive: '#8fb8c8',
      emissiveIntensity: 0.35,
    });
    for (let i = 0; i < 9; i++) {
      const g = new T.Group();
      for (const [x, y, r] of [
        [0, 0, 3],
        [2.8, -0.4, 2.2],
        [-2.8, -0.5, 2.1],
      ]) {
        const m = pieza(bola(r, 10), blanco, x, y, 0, g);
        m.castShadow = m.receiveShadow = false;
        m.scale.y = 0.6;
      }
      const a = i * 0.7;
      g.position.set(Math.cos(a) * 74, 17 + ((i * 5) % 9), Math.sin(a) * 74);
      g.rotation.y = -a + Math.PI / 2;
      this.nubes.push(g);
      this.grupo.add(g);
    }
  }

  /** Malla polar con relieve y una textura pintada en planta. */
  private suelo(): void {
    const TAM = 76;
    const [nr, na] = [38, 132];
    const pos: number[] = [];
    const uv: number[] = [];
    const idx: number[] = [];
    for (let r = 0; r <= nr; r++)
      for (let j = 0; j <= na; j++) {
        const a = (j / na) * VUELTA;
        const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
        pos.push(x, altura(x, z), z);
        uv.push(x / TAM + 0.5, 0.5 - z / TAM);
      }
    for (let r = 0; r < nr; r++)
      for (let j = 0; j < na; j++) {
        const p = r * (na + 1) + j;
        const q = p + na + 1;
        idx.push(p, p + 1, q, q, p + 1, q + 1);
      }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const malla = new T.Mesh(
      geo,
      new T.MeshLambertMaterial({ map: textura(2048, 2048, (g) => pintaSuelo(g, 2048 / TAM)) }),
    );
    malla.receiveShadow = true;
    this.grupo.add(malla);
  }

  private ponCasillas(contenidos: readonly ClaveCategoria[]): void {
    const tapas = new Map<string, T.Material>();
    const tapa = (color: string, tinta: string, icono: Icono, sede: boolean) => {
      const id = color + icono + sede;
      let m = tapas.get(id);
      if (!m) {
        const map = textura(256, 256, (g) => {
          g.fillStyle = color;
          g.fillRect(0, 0, 256, 256);
          if (sede) {
            g.strokeStyle = '#fff';
            g.lineWidth = 14;
            g.beginPath();
            g.arc(128, 128, 108, 0, 7);
            g.stroke();
          }
          dibuja(g, icono, 128, 128, sede ? 130 : 150, tinta);
        });
        tapas.set(id, (m = new T.MeshLambertMaterial({ map })));
      }
      return m;
    };

    for (const c of TABLERO) {
      const g = new T.Group();
      const { x, y, z } = posicion(c);
      g.position.set(x, y, z);
      const radio = radioCasilla(c.tipo);
      const alto = c.tipo === 'centro' || c.tipo === 'sede' ? 0.6 : 0.44;
      pieza(cilindro(radio + 0.14, radio + 0.2, alto, 40), '#ffffff', 0, -alto / 2 + 0.1, 0, g);
      const cat = c.sector === null ? null : CATEGORIAS[BASES[c.sector]];
      const cara =
        c.tipo === 'centro'
          ? new T.MeshLambertMaterial({ map: textura(1024, 1024, (k) => centro(k, contenidos)) })
          : cat
            ? tapa(cat.color, cat.tinta, contenidos[c.sector!], c.tipo === 'sede')
            : tapa('#ffffff', TINTA, 'dado', false);
      const disco = new T.Mesh(new T.CircleGeometry(radio, 40), cara);
      disco.rotation.x = -Math.PI / 2;
      disco.position.y = 0.115;
      disco.receiveShadow = true;
      // El icono se lee desde fuera de la isla, que es donde está la cámara.
      if (c.tipo !== 'centro') disco.rotation.z = -c.angulo + Math.PI / 2;
      g.add(disco);
      this.casillas.add(g);
      if (c.tipo === 'sede') this.quesoGigante(c.angulo, cat!.color);
    }
  }

  private quesoGigante(a: number, color: string): void {
    const s = new T.Shape();
    s.moveTo(0, 0);
    s.absarc(0, 0, 1.7, -Math.PI / 6, Math.PI / 6, false);
    s.lineTo(0, 0);
    const geo = new T.ExtrudeGeometry(s, {
      depth: 0.55,
      bevelEnabled: true,
      bevelSize: 0.06,
      bevelThickness: 0.06,
      bevelSegments: 2,
      curveSegments: 10,
    });
    const q = new T.Group();
    pieza(geo, color, -1, 0, -0.27, q);
    const [x, z] = [Math.cos(a) * 30.6, Math.sin(a) * 30.6];
    q.position.set(x, altura(x, z) + 1.5, z);
    this.quesos.push(q);
    this.temas.add(q);
  }

  private arbolado(): void {
    for (let i = 0; i < 48; i++) {
      const a = ((i + 0.5) / 48) * VUELTA;
      const s = Math.round(a / (Math.PI / 3));
      if (Math.abs(a - (s * Math.PI) / 3) < 0.12) continue;
      const r = 30.2 + ((i * 1.7) % 1.8);
      arbol(this.temas, Math.cos(a) * r, Math.sin(a) * r, 0.62 + ((i * 0.37) % 0.4), i);
    }
    for (let i = 0; i < 6; i++) {
      const a = ((i + 0.5) / 6) * VUELTA;
      [
        [11, 0],
        [22.2, 0.055],
        [22.4, -0.06],
      ].forEach(([r, d], j) =>
        arbol(this.temas, Math.cos(a + d) * r, Math.sin(a + d) * r, 0.8 + j * 0.1, i + j),
      );
    }
  }
}

export function radioCasilla(tipo: string): number {
  return tipo === 'centro' ? 5 : tipo === 'sede' ? 2.15 : 1.5;
}

function dibuja(
  g: CanvasRenderingContext2D,
  icono: Icono,
  x: number,
  y: number,
  t: number,
  c: string,
) {
  g.save();
  g.translate(x - t / 2, y - t / 2);
  g.scale(t / 24, t / 24);
  g.strokeStyle = c;
  g.lineWidth = 2.3;
  g.lineCap = g.lineJoin = 'round';
  g.stroke(new Path2D(ICONOS[icono]));
  g.restore();
}

function centro(g: CanvasRenderingContext2D, contenidos: readonly ClaveCategoria[]): void {
  BASES.forEach((b, s) => {
    const a = (s / 6) * VUELTA;
    g.fillStyle = CATEGORIAS[b].color;
    g.beginPath();
    g.moveTo(512, 512);
    g.arc(512, 512, 512, a - Math.PI / 6, a + Math.PI / 6);
    g.fill();
    g.save();
    g.translate(512 + Math.cos(a) * 350, 512 + Math.sin(a) * 350);
    g.rotate(a - Math.PI / 2);
    dibuja(g, contenidos[s], 0, 0, 190, CATEGORIAS[b].tinta);
    g.restore();
  });
  g.strokeStyle = g.fillStyle = '#fff';
  g.lineWidth = 16;
  for (let s = 0; s < 6; s++) {
    const a = ((s + 0.5) / 6) * VUELTA;
    g.beginPath();
    g.moveTo(512, 512);
    g.lineTo(512 + Math.cos(a) * 512, 512 + Math.sin(a) * 512);
    g.stroke();
  }
  g.beginPath();
  g.arc(512, 512, 150, 0, 7);
  g.fill();
}

function pintaSuelo(g: CanvasRenderingContext2D, escala: number): void {
  g.fillStyle = '#ffe9b8';
  g.fillRect(0, 0, 2048, 2048);
  g.translate(1024, 1024);
  g.scale(escala, escala);
  BASES.forEach((b, s) => {
    const a = ((s - 0.5) / 6) * VUELTA;
    g.fillStyle = SUELO[b];
    g.beginPath();
    g.moveTo(0, 0);
    g.arc(0, 0, 32.4, a, a + Math.PI / 3);
    g.fill();
    g.fillStyle = '#ffffff40';
    for (let i = 0; i < 70; i++) {
      const r = 5 + ((i * 7.31) % 27);
      const d = a + (((i * 0.377) % 1) * Math.PI) / 3;
      g.beginPath();
      g.arc(Math.cos(d) * r, Math.sin(d) * r, 0.16 + (i % 3) * 0.1, 0, 7);
      g.fill();
    }
  });
  g.lineCap = 'round';
  for (const [ancho, color] of [
    [4.9, '#ffffff'],
    [4.2, '#f3d9a0'],
  ] as const) {
    g.strokeStyle = color;
    g.lineWidth = ancho;
    g.beginPath();
    g.arc(0, 0, RADIO_ANILLO, 0, 7);
    g.stroke();
    for (let s = 0; s < 6; s++) {
      const a = (s / 6) * VUELTA;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(Math.cos(a) * RADIO_ANILLO, Math.sin(a) * RADIO_ANILLO);
      g.stroke();
    }
  }
}
