import { Component, computed, input, output } from '@angular/core';
import { BASES, ClaveBase, colorSector, contenido, nombreSector } from '../../dominio/categorias';
import { Reglas } from '../../dominio/partida';
import { IconoAtomo } from '../atomos/icono';
import { Opcion, SegmentoMolecula } from '../moleculas/segmento';

@Component({
  selector: 'app-ajustes-partida',
  imports: [IconoAtomo, SegmentoMolecula],
  template: `
    <section>
      <h3>{{ fijo() ? 'Categorías' : '¿Qué categoría cambias por «Tutor e-learning»?' }}</h3>
      <div class="categorias">
        @for (c of categorias(); track c.clave) {
          <button
            type="button"
            [style.background]="c.color"
            [style.color]="c.tinta"
            [attr.aria-pressed]="c.cambiada"
            [disabled]="fijo()"
            (click)="cambia({ cambia: c.clave })"
          >
            <app-icono [nombre]="c.icono" />{{ c.nombre }}
          </button>
        }
      </div>
    </section>
    <div class="fila">
      <section>
        <h3>Quesitos para ganar</h3>
        <app-segmento
          nombre="Quesitos para ganar"
          [opciones]="quesitos"
          [valor]="reglas().quesitos"
          [fijo]="fijo()"
          (valorChange)="cambia({ quesitos: $event })"
        />
      </section>
      <section>
        <h3>Si aciertas, vuelves a tirar</h3>
        <app-segmento
          nombre="Aciertos seguidos por turno"
          [opciones]="rachas"
          [valor]="reglas().racha"
          [fijo]="fijo()"
          (valorChange)="cambia({ racha: $event })"
        />
      </section>
    </div>
  `,
  styles: `
    :host {
      display: grid;
      gap: 20px;
    }
    h3 {
      margin-bottom: 8px;
    }
    .categorias {
      display: grid;
      grid-template-columns: repeat(6, minmax(0, 1fr));
      gap: 8px;
    }
    .categorias button {
      display: grid;
      justify-items: center;
      align-content: center;
      gap: 4px;
      min-height: 80px;
      padding: 8px 4px;
      border-radius: 16px;
      font-size: 13px;
      font-weight: 800;
      line-height: 1.1;
      text-align: center;
    }
    .categorias [aria-pressed='true'] {
      box-shadow:
        0 0 0 3px var(--papel),
        0 0 0 7px var(--tinta);
    }
    app-icono {
      font-size: 28px;
    }
    .fila {
      display: flex;
      flex-wrap: wrap;
      gap: 20px 32px;
    }
    @media (max-width: 560px) {
      .categorias {
        grid-template-columns: repeat(3, minmax(0, 1fr));
      }
    }
  `,
})
export class AjustesPartidaOrganismo {
  readonly reglas = input.required<Reglas>();
  readonly fijo = input(false);
  readonly reglasChange = output<Reglas>();

  protected readonly quesitos: readonly Opcion<Reglas['quesitos']>[] = [
    { valor: 6, texto: '6, clásico' },
    { valor: 3, texto: '3, rápida' },
  ];
  protected readonly rachas: readonly Opcion<number | null>[] = [
    { valor: null, texto: 'Sin límite' },
    { valor: 3, texto: 'Hasta 3 veces' },
  ];
  protected readonly categorias = computed(() => {
    const { cambia } = this.reglas();
    return BASES.map((clave: ClaveBase, s) => ({
      clave,
      ...colorSector(s),
      nombre: nombreSector(s, cambia),
      icono: contenido(s, cambia),
      cambiada: clave === cambia,
    }));
  });

  protected cambia(parte: Partial<Reglas>): void {
    this.reglasChange.emit({ ...this.reglas(), ...parte });
  }
}
