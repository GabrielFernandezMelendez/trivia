import { Component, computed, inject } from '@angular/core';
import { Juego } from '../../aplicacion/juego';
import { Icono } from '../../compartido/iconos';
import { colorSector, contenido, nombreSector } from '../../dominio/categorias';
import { TABLERO } from '../../dominio/tablero';
import { BotonAtomo } from '../atomos/boton';
import { IconoAtomo } from '../atomos/icono';

interface Ficha {
  readonly valor: number;
  readonly texto: string;
  readonly icono: Icono;
  readonly color: string;
  readonly tinta: string;
  readonly sede: boolean;
}

/** Lo que puede hacer ahora quien tiene el turno: tirar, elegir casilla o elegir categoría. */
@Component({
  selector: 'app-panel-accion',
  imports: [BotonAtomo, IconoAtomo],
  template: `
    @if (vista(); as v) {
      @if (pista(); as p) {
        <p role="status">{{ p }}</p>
      }
      @if (mio()) {
        @if (v.fase === 'dado') {
          <button appBoton (click)="juego.actua({ tipo: 'tirar' })">Lanzar el dado</button>
        }
        <div class="opciones">
          @for (f of opciones(); track f.valor) {
            <button
              type="button"
              [class.sede]="f.sede"
              [style.background]="f.color"
              [style.color]="f.tinta"
              (click)="elige(f.valor)"
              (pointerenter)="realza(f.valor)"
              (pointerleave)="realza(null)"
              (focus)="realza(f.valor)"
            >
              <app-icono [nombre]="f.icono" />{{ f.texto }}
            </button>
          }
        </div>
      }
    }
  `,
  host: { '(document:keydown.space)': 'espacio($event)' },
  styles: `
    :host {
      position: absolute;
      bottom: 20px;
      left: 50%;
      translate: -50%;
      display: grid;
      justify-items: center;
      gap: 12px;
      width: min(620px, calc(100% - 200px));
      text-align: center;
    }
    p {
      padding: 5px 14px;
      border-radius: 14px;
      background: var(--tinta);
      color: #fff;
      font-size: 15px;
    }
    .opciones {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 8px;
    }
    .opciones button {
      display: flex;
      align-items: center;
      gap: 8px;
      min-height: 46px;
      padding: 6px 14px;
      border-radius: 16px;
      font-weight: 800;
      font-size: 15px;
      box-shadow:
        0 4px 0 #0003,
        inset 0 0 0 2px #ffffff80;
    }
    .opciones .sede {
      box-shadow:
        0 4px 0 #0003,
        inset 0 0 0 4px #fff;
    }
    @media (max-width: 640px) {
      :host {
        width: calc(100% - 24px);
        bottom: 16px;
      }
    }
  `,
})
export class PanelAccionOrganismo {
  protected readonly juego = inject(Juego);
  protected readonly vista = computed(() => (this.juego.ocupada() ? null : this.juego.vista()));
  protected readonly mio = this.juego.esMiTurno;

  protected readonly pista = computed(() => {
    const v = this.vista();
    if (!v) return null;
    const { nombre } = v.jugadores[v.turno];
    switch (v.fase) {
      case 'dado':
        return this.mio() ? null : `${nombre} va a tirar…`;
      case 'destino':
        return this.mio()
          ? `Avanzas ${v.dado}. Elige casilla en el mapa o aquí`
          : `${nombre} elige casilla…`;
      case 'categoria':
        return this.mio() ? 'Casilla central: elige categoría' : `${nombre} elige categoría…`;
      default:
        return null;
    }
  });

  protected readonly opciones = computed<Ficha[]>(() => {
    const v = this.vista();
    if (!v) return [];
    const { cambia } = v.reglas;
    if (v.fase === 'categoria')
      return [0, 1, 2, 3, 4, 5].map((s) => ({
        valor: s,
        texto: nombreSector(s, cambia),
        icono: contenido(s, cambia),
        ...colorSector(s),
        sede: false,
      }));
    if (v.fase !== 'destino') return [];
    const libre = { color: '#ffffff', tinta: '#1d2440', sede: false };
    return v.destinos.map(({ casilla }) => {
      const { tipo, sector } = TABLERO[casilla];
      if (tipo === 'dado')
        return { valor: casilla, texto: 'Tira otra vez', icono: 'dado', ...libre };
      if (tipo === 'centro') return { valor: casilla, texto: 'Centro', icono: 'centro', ...libre };
      const sede = tipo === 'sede';
      return {
        valor: casilla,
        texto: nombreSector(sector!, cambia) + (sede ? ' · quesito' : ''),
        icono: contenido(sector!, cambia),
        ...colorSector(sector!),
        sede,
      };
    });
  });

  protected elige(valor: number): void {
    this.juego.actua(
      this.vista()!.fase === 'destino'
        ? { tipo: 'mover', casilla: valor }
        : { tipo: 'categoria', sector: valor },
    );
  }

  protected realza(valor: number | null): void {
    if (this.vista()?.fase === 'destino') this.juego.realza(valor);
  }

  protected espacio(e: Event): void {
    if ((e.target as HTMLElement).closest('button, input') || this.vista()?.fase !== 'dado') return;
    e.preventDefault();
    this.juego.actua({ tipo: 'tirar' });
  }
}
