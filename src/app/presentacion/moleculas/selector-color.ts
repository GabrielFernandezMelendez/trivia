import { Component, ElementRef, computed, inject, input, output, signal } from '@angular/core';
import { COLORES } from '../../dominio/colores';

/** Botón con el color actual que despliega los 14 disponibles. */
@Component({
  selector: 'app-selector-color',
  template: `
    <button
      type="button"
      class="actual"
      [style.background]="actual().color"
      [style.color]="actual().tinta"
      [attr.aria-expanded]="abierto()"
      [attr.aria-label]="'Color de ' + de() + ': ' + actual().nombre + '. Cambiar'"
      (click)="abierto.set(!abierto())"
    >
      {{ texto() }}
    </button>
    @if (abierto()) {
      <div class="paleta" role="group" [attr.aria-label]="'Colores para ' + de()">
        @for (c of colores; track $index) {
          <button
            type="button"
            [style.background]="c.color"
            [style.color]="c.tinta"
            [class.elegido]="$index === color()"
            [class.ocupado]="ocupados().includes($index) && $index !== color()"
            [disabled]="bloquea() && ocupados().includes($index) && $index !== color()"
            [attr.aria-label]="
              c.nombre + ($index !== color() && ocupados().includes($index) ? ', en uso' : '')
            "
            [attr.aria-pressed]="$index === color()"
            [title]="c.nombre"
            (click)="elige($index)"
          ></button>
        }
        @if (!bloquea()) {
          <p>Si eliges un color en uso, os lo intercambiáis.</p>
        }
      </div>
    }
  `,
  host: { '(document:pointerdown)': 'fuera($event)', '(keydown.escape)': 'abierto.set(false)' },
  styles: `
    :host {
      position: relative;
      flex: none;
    }
    .actual {
      display: grid;
      place-items: center;
      width: 44px;
      height: 44px;
      border-radius: 50%;
      font: 400 18px/1 var(--titular);
      box-shadow:
        inset 0 0 0 2px #0003,
        0 0 0 2px var(--papel);
    }
    .paleta {
      position: absolute;
      z-index: 5;
      top: 50px;
      left: 0;
      display: grid;
      grid-template-columns: repeat(7, 34px);
      gap: 8px;
      padding: 12px;
      border-radius: 18px;
      background: #fff;
      box-shadow:
        0 6px 24px #0005,
        0 0 0 2px var(--linea);
    }
    .paleta button {
      position: relative;
      width: 34px;
      height: 34px;
      border-radius: 50%;
      box-shadow: inset 0 0 0 2px #0003;
    }
    .paleta .elegido {
      outline: 3px solid var(--tinta);
      outline-offset: 2px;
    }
    .paleta .ocupado::after {
      content: '';
      position: absolute;
      inset: 12px;
      border-radius: 50%;
      background: currentColor;
    }
    .paleta button:disabled {
      opacity: 0.35;
    }
    p {
      grid-column: 1 / -1;
      font-size: 13px;
      line-height: 1.25;
      color: var(--suave);
    }
    @media (max-width: 420px) {
      .paleta {
        grid-template-columns: repeat(5, 38px);
      }
      .paleta button {
        width: 38px;
        height: 38px;
      }
    }
  `,
})
export class SelectorColorMolecula {
  readonly color = input.required<number>();
  readonly de = input.required<string>();
  readonly texto = input<string | number>('');
  readonly ocupados = input<readonly number[]>([]);
  /** Impide elegir un color en uso; si no, se intercambia. */
  readonly bloquea = input(false);
  readonly elegido = output<number>();
  protected readonly abierto = signal(false);
  protected readonly colores = COLORES;
  protected readonly actual = computed(() => COLORES[this.color()]);
  private readonly raiz: HTMLElement = inject(ElementRef).nativeElement;

  protected elige(i: number): void {
    this.elegido.emit(i);
    this.abierto.set(false);
    this.raiz.querySelector('button')?.focus();
  }

  protected fuera(e: Event): void {
    if (!this.raiz.contains(e.target as Node)) this.abierto.set(false);
  }
}
