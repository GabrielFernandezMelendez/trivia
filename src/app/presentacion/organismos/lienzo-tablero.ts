import {
  Component,
  ElementRef,
  OnDestroy,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { Juego } from '../../aplicacion/juego';
import { EscenaTablero } from '../../infraestructura/tres/escena-tablero';

/** Fondo 3D permanente: en la portada enseña la isla y en la partida, el juego. */
@Component({
  selector: 'app-lienzo-tablero',
  template: `
    <canvas #lienzo aria-label="Tablero 3D con forma de isla" role="img"></canvas>
    @if (sin3d()) {
      <p role="alert">
        Este navegador no puede mostrar gráficos 3D. Activa la aceleración por hardware o prueba con
        otro.
      </p>
    }
  `,
  styles: `
    canvas {
      position: fixed;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
      touch-action: none;
    }
    p {
      position: fixed;
      z-index: 9;
      inset: 0 0 auto;
      padding: 14px 20px;
      background: var(--tinta);
      color: #fff;
      text-align: center;
    }
  `,
})
export class LienzoTableroOrganismo implements OnDestroy {
  private readonly juego = inject(Juego);
  private readonly lienzo = viewChild.required<ElementRef<HTMLCanvasElement>>('lienzo');
  protected readonly sin3d = signal(false);
  private escena?: EscenaTablero;

  constructor() {
    afterNextRender(async () => {
      // Los números de las fichas se pintan en un canvas: la fuente tiene que estar cargada.
      await document.fonts.load('68px "Lilita One"').catch(() => null);
      try {
        this.escena = new EscenaTablero(this.lienzo().nativeElement);
      } catch {
        this.sin3d.set(true);
        return;
      }
      this.juego.conecta(this.escena);
    });
  }

  ngOnDestroy(): void {
    this.escena?.destruye();
  }
}
