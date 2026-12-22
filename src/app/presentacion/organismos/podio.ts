import { Component, computed, inject } from '@angular/core';
import { Juego } from '../../aplicacion/juego';
import { BotonAtomo } from '../atomos/boton';
import { QuesitosAtomo } from '../atomos/quesitos';

@Component({
  selector: 'app-podio',
  imports: [BotonAtomo, QuesitosAtomo],
  template: `
    @if (final(); as f) {
      <section aria-live="polite">
        <h2>¡Gana {{ f.ganador.nombre }}!</h2>
        <ol>
          @for (j of f.orden; track j.id) {
            <li>
              <app-quesitos [color]="j.color" [ganados]="j.quesitos" />
              <b>{{ j.nombre }}</b>
              {{ j.quesitos.length }} de 6
            </li>
          }
        </ol>
        <div class="botones">
          @if (juego.arbitra()) {
            <button appBoton (click)="juego.revancha()">Jugar otra</button>
          } @else {
            <p>Quien creó la sala puede empezar otra partida.</p>
          }
          <button appBoton [claro]="true" (click)="juego.sale()">Salir</button>
        </div>
      </section>
    }
  `,
  styles: `
    section {
      position: absolute;
      left: 50%;
      bottom: 20px;
      translate: -50%;
      width: min(560px, calc(100% - 32px));
      max-height: 70%;
      display: flex;
      flex-direction: column;
      padding: 24px 28px;
      border-radius: 28px;
      background: var(--papel);
      box-shadow: 0 8px 0 #0003;
      text-align: center;
    }
    h2 {
      font-size: clamp(28px, 6vw, 44px);
    }
    ol {
      margin: 14px 0 18px;
      padding: 0;
      overflow: auto;
      list-style: none;
      text-align: left;
    }
    li {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 2px 0;
    }
    li b {
      flex: 1;
    }
    app-quesitos {
      width: 32px;
      height: 32px;
    }
    .botones {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: 14px;
    }
  `,
})
export class PodioOrganismo {
  protected readonly juego = inject(Juego);
  protected readonly final = computed(() => {
    const v = this.juego.vista();
    if (v?.fase !== 'fin' || this.juego.ocupada()) return null;
    const ganador = v.jugadores[v.ganador!];
    const orden = [...v.jugadores].sort(
      (a, b) =>
        Number(b === ganador) - Number(a === ganador) || b.quesitos.length - a.quesitos.length,
    );
    return { ganador, orden };
  });
}
