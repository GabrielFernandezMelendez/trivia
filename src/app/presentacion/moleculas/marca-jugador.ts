import { Component, input } from '@angular/core';
import { Jugador } from '../../dominio/partida';
import { QuesitosAtomo } from '../atomos/quesitos';

/** Un jugador en el marcador. */
@Component({
  selector: 'app-marca-jugador',
  imports: [QuesitosAtomo],
  template: `
    <app-quesitos [color]="jugador().color" [ganados]="jugador().quesitos" />
    <span class="nombre">{{ jugador().nombre }}</span>
    @if (ausente()) {
      <span class="punto" title="Sin conexión"></span>
    }
    <span class="oculto">
      {{ jugador().quesitos.length }} quesitos{{ ausente() ? ', sin conexión' : ''
      }}{{ activo() ? ', tiene el turno' : '' }}
    </span>
  `,
  host: { '[class.activo]': 'activo()', '[class.derecha]': 'derecha()' },
  styles: `
    :host {
      display: flex;
      align-items: center;
      gap: 8px;
      min-height: 46px;
      padding: 4px 10px 4px 5px;
      border-radius: 24px;
      background: #fffaf0e8;
      font-size: 14px;
      font-weight: 800;
      line-height: 1.1;
      transform-origin: left;
      transition: transform 0.2s;
    }
    :host(.derecha) {
      flex-direction: row-reverse;
      padding: 4px 5px 4px 10px;
      text-align: right;
      transform-origin: right;
    }
    :host(.activo) {
      background: var(--tinta);
      color: #fff;
    }
    .nombre {
      flex: 1;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .punto {
      flex: none;
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: var(--acento);
    }
    @media (min-width: 641px) {
      :host(.activo) {
        transform: scale(1.07);
      }
    }
    @media (max-width: 640px) {
      :host {
        flex: none;
        max-width: 134px;
      }
    }
    @media (max-height: 460px) {
      :host {
        min-height: 36px;
      }
      app-quesitos {
        width: 28px;
        height: 28px;
      }
    }
  `,
})
export class MarcaJugadorMolecula {
  readonly jugador = input.required<Jugador>();
  readonly activo = input(false);
  readonly ausente = input(false);
  readonly derecha = input(false);
}
