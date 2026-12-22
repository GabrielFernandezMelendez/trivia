import { Component, input } from '@angular/core';

@Component({
  selector: 'button[appBoton]',
  template: `<ng-content />`,
  host: { type: 'button', '[class.claro]': 'claro()' },
  styles: `
    :host {
      min-height: 54px;
      padding: 8px 26px;
      border-radius: 18px;
      background: var(--acento);
      color: #fff;
      font: 400 21px/1.1 var(--titular);
      box-shadow: 0 5px 0 #9c1522;
      transition:
        transform 0.08s,
        box-shadow 0.08s;
    }
    :host(.claro) {
      background: var(--linea);
      color: var(--tinta);
      box-shadow: 0 5px 0 #bfb08d;
    }
    :host(:active:enabled) {
      transform: translateY(4px);
      box-shadow: 0 1px 0 #0006;
    }
    :host(:disabled) {
      background: #d8d2c4;
      color: #5b5f73;
      box-shadow: none;
    }
  `,
})
export class BotonAtomo {
  readonly claro = input(false);
}
