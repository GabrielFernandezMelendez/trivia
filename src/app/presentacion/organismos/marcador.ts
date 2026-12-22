import { Component, ElementRef, computed, effect, inject, input } from '@angular/core';
import { Jugador } from '../../dominio/partida';
import { MarcaJugadorMolecula } from '../moleculas/marca-jugador';

/** Hasta 14 jugadores: dos columnas en pantallas anchas y una tira deslizable en el móvil. */
@Component({
  selector: 'app-marcador',
  imports: [MarcaJugadorMolecula],
  template: `
    @for (lado of lados(); track $index) {
      <div [class.derecha]="$index === 1">
        @for (j of lado; track j.id) {
          <app-marca-jugador
            [jugador]="j"
            [activo]="j.id === turno()"
            [ausente]="ausentes().includes(j.id)"
            [derecha]="lado === lados()[1]"
          />
        }
      </div>
    }
  `,
  styles: `
    div {
      position: absolute;
      top: 12px;
      left: 12px;
      display: grid;
      gap: 6px;
      width: 148px;
    }
    .derecha {
      left: auto;
      right: 12px;
    }
    @media (max-width: 640px) {
      :host {
        position: absolute;
        inset: 8px 0 auto;
        display: flex;
        gap: 6px;
        overflow-x: auto;
        padding: 4px 8px;
        scrollbar-width: none;
      }
      div {
        position: static;
        display: flex;
        width: auto;
        flex: none;
      }
    }
    @media (max-height: 460px) {
      div {
        gap: 3px;
      }
    }
  `,
})
export class MarcadorOrganismo {
  readonly jugadores = input.required<readonly Jugador[]>();
  readonly turno = input.required<number>();
  readonly ausentes = input<readonly number[]>([]);
  protected readonly lados = computed(() => {
    const js = this.jugadores();
    const mitad = Math.ceil(js.length / 2);
    return [js.slice(0, mitad), js.slice(mitad)];
  });

  constructor() {
    const raiz: HTMLElement = inject(ElementRef).nativeElement;
    effect(() => {
      const turno = this.turno();
      requestAnimationFrame(() => {
        const activo = raiz.querySelectorAll<HTMLElement>('app-marca-jugador')[turno];
        if (activo && innerWidth <= 640)
          raiz.scrollLeft = activo.offsetLeft - (raiz.clientWidth - activo.offsetWidth) / 2;
      });
    });
  }
}
