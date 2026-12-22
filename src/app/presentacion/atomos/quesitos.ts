import { Component, computed, input } from '@angular/core';
import { BASES, CATEGORIAS } from '../../dominio/categorias';
import { COLORES } from '../../dominio/colores';

const SECTORES = BASES.map((b, s) => {
  const a = (s * Math.PI) / 3 - Math.PI / 2;
  const p = (g: number) =>
    `${(20 + 13 * Math.cos(g)).toFixed(1)} ${(20 + 13 * Math.sin(g)).toFixed(1)}`;
  return { trazo: `M20 20L${p(a)}A13 13 0 0 1 ${p(a + Math.PI / 3)}Z`, color: CATEGORIAS[b].color };
});

/** Ficha vista de frente, con los quesitos ganados. */
@Component({
  selector: 'app-quesitos',
  template: `
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="19" [attr.fill]="tono()" stroke="#0003" />
      @for (s of sectores; track $index) {
        <path
          [attr.d]="s.trazo"
          [attr.fill]="ganados().includes($index) ? s.color : '#3a3f58'"
          stroke="#fffaf0"
          stroke-width="1.2"
        />
      }
    </svg>
  `,
  styles: `
    :host {
      display: block;
      flex: none;
      width: 38px;
      height: 38px;
    }
    svg {
      display: block;
    }
  `,
})
export class QuesitosAtomo {
  readonly color = input.required<number>();
  readonly ganados = input<readonly number[]>([]);
  protected readonly sectores = SECTORES;
  protected readonly tono = computed(() => COLORES[this.color()].color);
}
