import * as T from 'three';
import { Encuadre } from '../../aplicacion/puertos/escenario';

interface Plano {
  readonly distancia: number;
  readonly alto: number;
  /** Cuánto sube la imagen para dejar sitio a la interfaz de abajo (fracción de pantalla). */
  readonly sube: number;
}

/** Sigue a la ficha activa desde fuera de la isla, mirando hacia el centro. */
export class Camara {
  readonly lente = new T.PerspectiveCamera(42, 1, 0.5, 600);
  objetivo: T.Vector3 | null = null;
  mapa = false;
  desvio = 0;
  zoom = 1;
  readonly mira = new T.Vector3(0, 2, 0);
  giro = 1.2;
  private rumbo = 1.2;
  private modo: Encuadre = 'portada';
  private plano: Plano = { distancia: 58, alto: 0.5, sube: 0 };
  private actual = { distancia: 62, alto: 0.5, sube: 0 };

  encuadra(modo: Encuadre, pasos = 1): void {
    this.modo = modo;
    this.plano = {
      portada: { distancia: 58, alto: 0.5, sube: 0 },
      ficha: { distancia: 17, alto: 0.55, sube: 0.04 },
      elegir: { distancia: 27 + pasos * 4.6, alto: 0.95, sube: 0.07 },
      pregunta: { distancia: 15, alto: 0.42, sube: 0.24 },
    }[modo];
  }

  /** Al empezar en el centro no hay «fuera»: se alinea con uno de los caminos. */
  centra(): void {
    this.rumbo = Math.PI / 3;
    this.desvio = 0;
    this.zoom = 1;
  }

  anima(dt: number, ancho: number, alto: number): void {
    const enMapa = this.mapa && this.modo !== 'pregunta' && this.modo !== 'portada';
    const plano = enMapa ? { distancia: 62, alto: 1.02, sube: 0 } : this.plano;
    const lejos = enMapa || this.modo === 'portada';
    const meta = new T.Vector3(0, lejos ? 0.5 : 1, 0);
    if (this.modo === 'portada') this.rumbo += dt * 0.06;
    else if (!enMapa && this.objetivo) {
      meta.copy(this.objetivo).y += 1.2;
      if (Math.hypot(meta.x, meta.z) > 6) this.rumbo = Math.atan2(meta.z, meta.x);
    }
    const aspecto = ancho / alto;
    const ajuste = aspecto >= 1 ? 1 : lejos ? Math.min(2, 1.15 / aspecto) : 1.25;
    const rapido = 1 - Math.exp(-dt * 4);
    const lento = 1 - Math.exp(-dt * 2.2);
    const a = this.actual;
    this.mira.lerp(meta, rapido);
    a.distancia += (plano.distancia * ajuste * this.zoom - a.distancia) * lento;
    a.alto += (plano.alto - a.alto) * lento;
    a.sube += (plano.sube - a.sube) * lento;
    const vuelta = Math.PI * 2;
    let d = (this.rumbo + this.desvio - this.giro) % vuelta;
    if (d > Math.PI) d -= vuelta;
    if (d < -Math.PI) d += vuelta;
    this.giro += d * lento;

    const h = Math.cos(a.alto) * a.distancia;
    this.lente.position.set(
      this.mira.x + Math.cos(this.giro) * h,
      this.mira.y + Math.sin(a.alto) * a.distancia,
      this.mira.z + Math.sin(this.giro) * h,
    );
    this.lente.lookAt(this.mira);
    this.lente.aspect = aspecto;
    this.lente.setViewOffset(ancho, alto, 0, a.sube * alto, ancho, alto);
  }
}
