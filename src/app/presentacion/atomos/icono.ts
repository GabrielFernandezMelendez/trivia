import { Component, computed, input } from '@angular/core';
import { Icono, ICONOS } from '../../compartido/iconos';

@Component({
  selector: 'app-icono',
  template: `<svg viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="trazo()" /></svg>`,
  styles: `
    :host {
      display: inline-flex;
      flex: none;
      width: 1em;
      height: 1em;
    }
    svg {
      width: 100%;
      height: 100%;
      fill: none;
      stroke: currentColor;
      stroke-width: 2;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
  `,
})
export class IconoAtomo {
  readonly nombre = input.required<Icono>();
  protected readonly trazo = computed(() => ICONOS[this.nombre()]);
}
