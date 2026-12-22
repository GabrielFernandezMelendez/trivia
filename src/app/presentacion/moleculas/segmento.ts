import { Component, input, model } from '@angular/core';

export interface Opcion<T> {
  readonly valor: T;
  readonly texto: string;
}

/** Elección única entre pocas opciones. */
@Component({
  selector: 'app-segmento',
  template: `
    @for (o of opciones(); track o.valor) {
      <button
        type="button"
        [attr.aria-pressed]="o.valor === valor()"
        [disabled]="fijo()"
        (click)="valor.set(o.valor)"
      >
        {{ o.texto }}
      </button>
    }
  `,
  host: { role: 'group', '[attr.aria-label]': 'nombre()' },
  styles: `
    :host {
      display: inline-flex;
      padding: 4px;
      border-radius: 14px;
      background: var(--linea);
    }
    button {
      min-height: 44px;
      padding: 4px 16px;
      border-radius: 11px;
      font-weight: 800;
      font-size: 15px;
    }
    [aria-pressed='true'] {
      background: var(--tinta);
      color: #fff;
    }
  `,
})
export class SegmentoMolecula<T> {
  readonly nombre = input.required<string>();
  readonly opciones = input.required<readonly Opcion<T>[]>();
  readonly valor = model.required<T>();
  readonly fijo = input(false);
}
