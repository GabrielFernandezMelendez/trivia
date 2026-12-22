import * as T from 'three';

// Los colores se aprobaron en el mockup sin conversión de espacio de color: aquí se mantiene igual.
T.ColorManagement.enabled = false;

const cache = new Map<string, T.MeshLambertMaterial>();

/** Material mate compartido por color. */
export function mate(color: string): T.MeshLambertMaterial {
  let m = cache.get(color);
  if (!m) cache.set(color, (m = new T.MeshLambertMaterial({ color })));
  return m;
}

export function pieza(
  g: T.BufferGeometry,
  color: string | T.Material,
  x: number,
  y: number,
  z: number,
  padre: T.Object3D,
): T.Mesh {
  const m = new T.Mesh(g, typeof color === 'string' ? mate(color) : color);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  padre.add(m);
  return m;
}

export const caja = (a: number, b: number, c: number) => new T.BoxGeometry(a, b, c);
export const cilindro = (a: number, b: number, h: number, n = 20) =>
  new T.CylinderGeometry(a, b, h, n);
export const bola = (r: number, n = 18) =>
  new T.SphereGeometry(r, n, Math.max(8, Math.floor(n * 0.7)));
export const cono = (r: number, h: number, n = 18) => new T.ConeGeometry(r, h, n);

export function textura(
  ancho: number,
  alto: number,
  pinta: (g: CanvasRenderingContext2D) => void,
): T.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = ancho;
  c.height = alto;
  pinta(c.getContext('2d')!);
  const t = new T.CanvasTexture(c);
  t.anisotropy = 8;
  return t;
}

/** Libera la memoria de la gráfica de un grupo, salvo los materiales compartidos. */
export function vacia(grupo: T.Object3D): void {
  const compartidos = new Set<T.Material>(cache.values());
  grupo.traverse((o) => {
    if (!(o instanceof T.Mesh || o instanceof T.Sprite)) return;
    if (o instanceof T.Mesh) o.geometry.dispose();
    for (const m of [o.material].flat() as (T.Material & { map?: T.Texture | null })[]) {
      if (compartidos.has(m)) continue;
      m.map?.dispose();
      m.dispose();
    }
  });
  grupo.clear();
}
