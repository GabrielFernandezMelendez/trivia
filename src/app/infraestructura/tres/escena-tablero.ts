import * as T from 'three';
import { Encuadre, Escenario } from '../../aplicacion/puertos/escenario';
import { Ritmo } from '../../aplicacion/ritmo';
import { BASES, CATEGORIAS, ClaveCategoria } from '../../dominio/categorias';
import { TABLERO } from '../../dominio/tablero';
import { Camara } from './camara';
import { Confeti } from './confeti';
import { Dado } from './dado';
import { Ficha } from './ficha';
import { cono, vacia } from './herramientas';
import { Isla, radioCasilla } from './isla';
import { posicion } from './relieve';

/** De más a menos exigente: resolución máxima y sombras. */
const CALIDADES = [
  { resolucion: 2, sombras: true },
  { resolucion: 1.25, sombras: true },
  { resolucion: 1, sombras: false },
  { resolucion: 0.6, sombras: false },
];
const MS_LENTO = 40;
const MUESTRA = 40;

interface Marca {
  readonly casilla: number;
  readonly halo: T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>;
  readonly flecha: T.Mesh;
  readonly zona: T.Mesh;
}

/** Tablero 3D con Three.js. Lanza un error si el navegador no tiene WebGL. */
export class EscenaTablero implements Escenario {
  readonly ritmo = new Ritmo();
  private readonly pintor: T.WebGLRenderer;
  private readonly escena = new T.Scene();
  private readonly camara = new Camara();
  private readonly sol = new T.DirectionalLight('#fff3d6', 0.42 * Math.PI);
  private readonly isla = new Isla();
  private readonly dado = new Dado();
  private readonly confetis = new Confeti();
  private readonly flecha = new T.Mesh(
    cono(0.5, 0.9, 4),
    new T.MeshBasicMaterial({ color: '#e8303f' }),
  );
  private readonly grupoMarcas = new T.Group();
  private marcas: Marca[] = [];
  private fichas: Ficha[] = [];
  private activa: number | null = null;
  private sobre: number | null = null;
  private tocar: (casilla: number) => void = () => {};
  private t = 0;
  private suelo = 0;
  private antes = 0;
  private cuadro = 0;
  private calidad = 0;
  private muestras = 0;
  private gastado = 0;
  private readonly oculto: ReturnType<typeof setInterval>;
  private readonly medidor: ResizeObserver;

  constructor(private readonly lienzo: HTMLCanvasElement) {
    this.pintor = new T.WebGLRenderer({ canvas: lienzo, antialias: true });
    this.pintor.outputColorSpace = T.LinearSRGBColorSpace;
    this.pintor.shadowMap.enabled = true;
    this.pintor.shadowMap.type = T.PCFSoftShadowMap;
    this.escena.fog = new T.Fog('#c9eefb', 60, 170);
    this.escena.add(new T.HemisphereLight('#ffffff', '#e9cfa6', 0.78 * Math.PI));
    this.sol.castShadow = true;
    this.sol.shadow.mapSize.set(2048, 2048);
    this.sol.shadow.bias = -0.0006;
    this.sol.shadow.normalBias = 0.04;
    const s = this.sol.shadow.camera;
    [s.left, s.right, s.top, s.bottom, s.near, s.far] = [-30, 30, 30, -30, 1, 110];
    this.flecha.rotation.x = Math.PI;
    this.flecha.visible = false;
    this.escena.add(this.sol, this.sol.target, this.isla.grupo, this.dado.grupo);
    this.escena.add(this.confetis.malla, this.flecha, this.grupoMarcas);
    this.escucha();
    this.medidor = new ResizeObserver(() => this.mide());
    this.medidor.observe(lienzo);
    this.mide();
    this.cuadro = requestAnimationFrame(this.bucle);
    // En segundo plano no hay fotogramas, pero la partida del anfitrión no puede pararse.
    this.oculto = setInterval(() => document.hidden && this.avanza(0.5), 500);
  }

  destruye(): void {
    cancelAnimationFrame(this.cuadro);
    clearInterval(this.oculto);
    this.medidor.disconnect();
    this.ritmo.cancela();
    vacia(this.escena);
    this.pintor.dispose();
  }

  monta(contenidos: readonly ClaveCategoria[]): void {
    this.isla.monta(contenidos);
  }

  creaFichas(colores: readonly number[]): void {
    for (const f of this.fichas) {
      this.escena.remove(f.grupo);
      vacia(f.grupo);
    }
    this.fichas = colores.map((c, i) => new Ficha(c, i + 1));
    this.fichas.forEach((f) => this.escena.add(f.grupo));
  }

  quesitos(ficha: number, sectores: readonly number[]): void {
    this.fichas[ficha].quesitos(sectores);
  }

  coloca(casillas: readonly number[], activa: number, alInstante: boolean): void {
    const porCasilla = new Map<number, number[]>();
    casillas.forEach((c, i) => porCasilla.set(c, [...(porCasilla.get(c) ?? []), i]));
    for (const [casilla, juntas] of porCasilla) {
      const { tipo } = TABLERO[casilla];
      const p = posicion(TABLERO[casilla]);
      const enCentro = tipo === 'centro';
      const radio = enCentro ? 3.6 : tipo === 'sede' ? 1.75 : 1.35;
      const resto = juntas.filter((i) => i !== activa);
      for (const i of juntas) {
        const f = this.fichas[i];
        const meta = new T.Vector3(p.x, p.y + 0.1, p.z);
        if (i !== activa && (juntas.length > 1 || enCentro)) {
          const a = (resto.indexOf(i) / resto.length) * Math.PI * 2 + 0.4;
          meta.x += Math.cos(a) * radio;
          meta.z += Math.sin(a) * radio;
        }
        f.escala =
          i === activa
            ? 1
            : enCentro
              ? 0.8
              : juntas.length === 1
                ? 0.85
                : resto.length > 4
                  ? 0.5
                  : 0.62;
        const pos = f.grupo.position;
        if (alInstante) pos.copy(meta);
        else if (pos.distanceTo(meta) > 0.05) {
          const desde = pos.clone();
          void this.ritmo.anima(320, (k) => {
            pos.lerpVectors(desde, meta, k).y += Math.sin(k * Math.PI) * 0.7;
          });
        }
      }
    }
    this.suelo = posicion(TABLERO[casillas[activa]]).y;
  }

  async salta(ficha: number, casilla: number): Promise<void> {
    const f = this.fichas[ficha];
    const desde = f.grupo.position.clone();
    const p = posicion(TABLERO[casilla]);
    const hasta = new T.Vector3(p.x, p.y + 0.1, p.z);
    f.saltando = true;
    await this.ritmo.anima(360, (k) => {
      f.grupo.position.lerpVectors(desde, hasta, k).y += Math.sin(k * Math.PI) * 1.5;
      f.cuerpo.rotation.z = Math.sin(k * Math.PI * 2) * 0.18;
    });
    f.saltando = false;
    this.suelo = p.y;
  }

  sigue(ficha: number | null): void {
    this.activa = ficha;
    this.camara.objetivo = ficha === null ? null : this.fichas[ficha].grupo.position;
    this.flecha.visible = ficha !== null && !this.dado.grupo.visible;
  }

  encuadra(modo: Encuadre, pasos?: number): void {
    this.camara.encuadra(modo, pasos);
  }

  centraCamara(): void {
    this.camara.centra();
  }

  mapa(ver: boolean): void {
    this.camara.mapa = ver;
  }

  muestraDado(ver: boolean): void {
    this.dado.grupo.visible = this.dado.girando = ver;
    this.flecha.visible = !ver && this.activa !== null;
  }

  async tira(ficha: number, valor: number): Promise<void> {
    this.muestraDado(true);
    const f = this.fichas[ficha];
    const y = f.grupo.position.y;
    f.saltando = true;
    await this.ritmo.anima(260, (k) => {
      f.grupo.position.y = y + Math.sin(k * Math.PI) * 1.7;
      if (k > 0.45 && this.dado.girando) this.dado.para(valor);
    });
    f.saltando = false;
    f.grupo.position.y = y;
  }

  destinos(casillas: readonly number[]): void {
    vacia(this.grupoMarcas);
    this.marcas = casillas.map((casilla) => {
      const c = TABLERO[casilla];
      const color = c.sector === null ? '#ffffff' : CATEGORIAS[BASES[c.sector]].color;
      const radio = radioCasilla(c.tipo) + (c.tipo === 'centro' ? 0 : 0.2);
      const g = new T.Group();
      const p = posicion(c);
      g.position.set(p.x, p.y, p.z);
      const halo = new T.Mesh(
        new T.CylinderGeometry(radio, radio, 5, 28, 1, true),
        new T.MeshBasicMaterial({
          color,
          transparent: true,
          opacity: 0.28,
          depthWrite: false,
          side: T.DoubleSide,
        }),
      );
      halo.position.y = 2.5;
      const flecha = new T.Mesh(cono(0.8, 1.3, 4), new T.MeshBasicMaterial({ color: '#ffffff' }));
      flecha.rotation.x = Math.PI;
      const zona = new T.Mesh(
        new T.CylinderGeometry(radio + 0.4, radio + 0.4, 5, 12),
        new T.MeshBasicMaterial({ visible: false }),
      );
      zona.position.y = 2.4;
      g.add(halo, flecha, zona);
      this.grupoMarcas.add(g);
      return { casilla, halo, flecha, zona };
    });
  }

  realza(casilla: number | null): void {
    this.sobre = casilla;
  }

  alTocar(f: (casilla: number) => void): void {
    this.tocar = f;
  }

  confeti(ficha: number): void {
    this.confetis.lanza(this.fichas[ficha].grupo.position);
  }

  private readonly bucle = (ahora: number): void => {
    this.cuadro = requestAnimationFrame(this.bucle);
    const ms = ahora - this.antes;
    this.antes = ahora;
    this.avanza(Math.min(0.15, ms / 1000));
    this.vigilaCalidad(ms);
    this.pintor.render(this.escena, this.camara.lente);
  };

  /** Si el dispositivo no llega, baja la calidad en vez de ir a tirones. */
  private vigilaCalidad(ms: number): void {
    if (ms > 1000 || this.calidad === CALIDADES.length - 1) return;
    this.gastado += ms;
    if (++this.muestras < MUESTRA) return;
    if (this.gastado / MUESTRA > MS_LENTO) {
      this.calidad++;
      this.sol.castShadow = CALIDADES[this.calidad].sombras;
      this.mide();
    }
    this.muestras = this.gastado = 0;
  }

  private avanza(dt: number): void {
    this.ritmo.avanza(dt);
    const d = dt * Math.min(3, this.ritmo.velocidad);
    this.t += d;
    const { lienzo, camara, t } = this;
    camara.anima(d, lienzo.clientWidth || 1, lienzo.clientHeight || 1);
    this.sol.target.position.copy(camara.mira);
    this.sol.position.set(camara.mira.x + 22, camara.mira.y + 42, camara.mira.z + 14);
    this.fichas.forEach((f, i) => f.anima(t, d, Math.PI / 2 - camara.giro, i));
    if (this.activa !== null) {
      const p = this.fichas[this.activa].grupo.position;
      this.flecha.position.set(p.x, p.y + 4.1 + Math.sin(t * 5) * 0.2, p.z);
      this.dado.grupo.position.set(p.x, this.suelo + 4.5, p.z);
      this.dado.grupo.quaternion.copy(camara.lente.quaternion);
    }
    this.dado.anima(d);
    for (const m of this.marcas) {
      const elegida = m.casilla === this.sobre;
      m.flecha.position.y =
        (TABLERO[m.casilla].tipo === 'centro' ? 5 : 3.9) + Math.sin(t * 5) * 0.35;
      m.flecha.rotation.y = t * 2;
      m.flecha.scale.setScalar(elegida ? 1.6 : 1);
      m.halo.material.opacity = elegida ? 0.55 : 0.28;
    }
    this.isla.anima(t, d);
    this.confetis.anima(t, d);
  }

  private mide(): void {
    const { clientWidth: w, clientHeight: h } = this.lienzo;
    this.pintor.setPixelRatio(Math.min(CALIDADES[this.calidad].resolucion, devicePixelRatio || 1));
    this.pintor.setSize(w, h, false);
  }

  /** Arrastrar gira, la rueda acerca y un toque elige casilla. */
  private escucha(): void {
    const { lienzo } = this;
    const rayo = new T.Raycaster();
    let x: number | null = null;
    let movido = 0;
    lienzo.addEventListener('pointerdown', (e) => {
      x = e.clientX;
      movido = 0;
      lienzo.setPointerCapture(e.pointerId);
    });
    lienzo.addEventListener('pointermove', (e) => {
      if (x === null) return;
      const d = e.clientX - x;
      x = e.clientX;
      movido += Math.abs(d);
      this.camara.desvio += d * 0.006;
    });
    lienzo.addEventListener('pointercancel', () => (x = null));
    lienzo.addEventListener('pointerup', (e) => {
      x = null;
      if (movido > 8 || !this.marcas.length) return;
      const r = lienzo.getBoundingClientRect();
      const punto = new T.Vector2(
        ((e.clientX - r.left) / r.width) * 2 - 1,
        1 - ((e.clientY - r.top) / r.height) * 2,
      );
      rayo.setFromCamera(punto, this.camara.lente);
      const [toque] = rayo.intersectObjects(this.marcas.map((m) => m.zona));
      const marca = toque && this.marcas.find((m) => m.zona === toque.object);
      if (marca) this.tocar(marca.casilla);
    });
    lienzo.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        this.camara.zoom = Math.min(1.9, Math.max(0.6, this.camara.zoom * (1 + e.deltaY * 0.001)));
      },
      { passive: false },
    );
  }
}
