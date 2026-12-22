import { Component, computed, inject, signal } from '@angular/core';
import { Juego } from '../../aplicacion/juego';
import { LARGO_NOMBRE, limpiaNombre } from '../../aplicacion/protocolo';
import { ALMACEN } from '../../aplicacion/puertos/almacen';
import { COLORES, MAX_JUGADORES, MIN_JUGADORES } from '../../dominio/colores';
import { REGLAS, Reglas } from '../../dominio/partida';
import { BotonAtomo } from '../atomos/boton';
import { SelectorColorMolecula } from '../moleculas/selector-color';
import { AjustesPartidaOrganismo } from '../organismos/ajustes-partida';
import { PlantillaPanel } from './plantilla-panel';

interface Fila {
  readonly id: number;
  readonly nombre: string;
  readonly color: number;
  readonly cpu: boolean;
}
interface Preferencias {
  readonly reglas: Reglas;
  readonly filas: readonly Fila[];
}
const CLAVE = 'local';

/** Preparación de una partida en un solo ordenador. */
@Component({
  selector: 'app-pagina-local',
  imports: [BotonAtomo, SelectorColorMolecula, AjustesPartidaOrganismo, PlantillaPanel],
  template: `
    <app-plantilla-panel
      titulo="En un solo ordenador"
      subtitulo="Escribid los nombres, elegid color y a jugar."
    >
      <section>
        <div class="cabecera">
          <h3>{{ filas().length }} jugadores</h3>
          <button type="button" [disabled]="filas().length >= max" (click)="anade()">
            + Añadir jugador
          </button>
        </div>
        <ol>
          @for (f of filas(); track f.id; let i = $index) {
            <li>
              <app-selector-color
                [color]="f.color"
                [texto]="i + 1"
                [de]="f.nombre || 'jugador ' + (i + 1)"
                [ocupados]="ocupados()"
                (elegido)="cambiaColor(f, $event)"
              />
              <input
                [id]="'nombre-' + f.id"
                [value]="f.nombre"
                [maxLength]="largo"
                [placeholder]="'Jugador ' + (i + 1)"
                [attr.aria-label]="'Nombre del jugador ' + (i + 1)"
                autocomplete="off"
                (input)="cambia(f.id, { nombre: $any($event.target).value })"
              />
              <button
                type="button"
                class="tipo"
                [attr.aria-pressed]="f.cpu"
                [attr.aria-label]="'Que la CPU juegue por ' + (f.nombre || 'jugador ' + (i + 1))"
                (click)="cambia(f.id, { cpu: !f.cpu })"
              >
                CPU
              </button>
              <button
                type="button"
                class="quita"
                [disabled]="filas().length <= min"
                [attr.aria-label]="'Quitar a ' + (f.nombre || 'jugador ' + (i + 1))"
                (click)="quita(f.id)"
              >
                ×
              </button>
            </li>
          }
        </ol>
      </section>
      <app-ajustes-partida [reglas]="reglas()" (reglasChange)="ponReglas($event)" />
      <ng-container pie>
        <button appBoton (click)="empieza()">Empezar partida</button>
        <button appBoton [claro]="true" (click)="juego.sale()">Volver</button>
      </ng-container>
    </app-plantilla-panel>
  `,
  styles: `
    .cabecera {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 10px;
    }
    .cabecera button {
      min-height: 44px;
      padding: 0 16px;
      border-radius: 14px;
      background: var(--linea);
      font-weight: 800;
    }
    .cabecera button:disabled {
      opacity: 0.45;
    }
    ol {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
      gap: 8px;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    li {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 5px;
      border-radius: 28px 16px 16px 28px;
      background: #fff;
      box-shadow: inset 0 0 0 2px var(--linea);
    }
    input {
      flex: 1;
      width: 0;
      height: 44px;
      padding: 0 6px;
      border: 0;
      border-radius: 8px;
      background: none;
      font-weight: 800;
      font-size: 16px;
    }
    .tipo,
    .quita {
      min-width: 44px;
      height: 44px;
      border-radius: 12px;
      font-size: 13px;
      font-weight: 800;
    }
    .tipo {
      padding: 0 10px;
      background: var(--linea);
    }
    .tipo[aria-pressed='true'] {
      background: var(--tinta);
      color: #fff;
    }
    .quita {
      font-size: 22px;
      color: var(--suave);
    }
    .quita:disabled {
      opacity: 0.3;
    }
  `,
})
export class PaginaLocal {
  protected readonly juego = inject(Juego);
  private readonly almacen = inject(ALMACEN);
  protected readonly min = MIN_JUGADORES;
  protected readonly max = MAX_JUGADORES;
  protected readonly largo = LARGO_NOMBRE;
  protected readonly reglas = signal<Reglas>(REGLAS);
  protected readonly filas = signal<readonly Fila[]>(
    [0, 1, 2, 3].map((id) => ({ id, nombre: '', color: id, cpu: false })),
  );
  protected readonly ocupados = computed(() => this.filas().map((f) => f.color));

  constructor() {
    const antes = this.almacen.lee<Preferencias>(CLAVE);
    if (antes?.filas?.length) {
      this.filas.set(antes.filas);
      this.ponReglas(antes.reglas);
    }
  }

  protected ponReglas(r: Reglas): void {
    if (r.cambia !== this.reglas().cambia) this.juego.decora(r);
    this.reglas.set(r);
  }

  protected cambia(id: number, parte: Partial<Fila>): void {
    this.filas.update((fs) => fs.map((f) => (f.id === id ? { ...f, ...parte } : f)));
  }

  /** Con 14 jugadores no queda ningún color libre: elegir uno en uso lo intercambia. */
  protected cambiaColor(fila: Fila, color: number): void {
    this.filas.update((fs) =>
      fs.map((f) =>
        f.id === fila.id ? { ...f, color } : f.color === color ? { ...f, color: fila.color } : f,
      ),
    );
  }

  protected anade(): void {
    this.filas.update((fs) => {
      const color = COLORES.findIndex((_, i) => fs.every((f) => f.color !== i));
      return [...fs, { id: Math.max(...fs.map((f) => f.id)) + 1, nombre: '', color, cpu: false }];
    });
  }

  protected quita(id: number): void {
    this.filas.update((fs) => fs.filter((f) => f.id !== id));
  }

  protected empieza(): void {
    this.almacen.guarda(CLAVE, {
      reglas: this.reglas(),
      filas: this.filas(),
    } satisfies Preferencias);
    this.juego.juegaAqui(
      this.reglas(),
      this.filas().map(({ nombre, color, cpu }, i) => ({
        nombre: limpiaNombre(nombre) || `Jugador ${i + 1}`,
        color,
        cpu,
      })),
    );
  }
}
