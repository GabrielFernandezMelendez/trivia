import { Component, inject } from '@angular/core';
import { Juego } from '../../aplicacion/juego';
import { BotonAtomo } from '../atomos/boton';
import { PlantillaPanel } from './plantilla-panel';

@Component({
  selector: 'app-pagina-inicio',
  imports: [BotonAtomo, PlantillaPanel],
  template: `
    <app-plantilla-panel
      titulo="La isla del trivial"
      subtitulo="Consigue los seis quesitos y vuelve al centro para ganar. De 2 a 14 jugadores."
      [estrecho]="true"
    >
      @if (juego.aviso(); as a) {
        <p class="aviso" role="alert">{{ a }}</p>
      }
      @if (juego.guardada()) {
        <section>
          <div>
            <h2>Partida a medias</h2>
            <p>Sigue donde la dejaste en este navegador.</p>
          </div>
          <button appBoton [disabled]="juego.conectando()" (click)="juego.continua()">
            Continuar
          </button>
        </section>
      }
      <section>
        <div>
          <h2>En un solo ordenador</h2>
          <p>Escribís los nombres, elegís color y os turnáis.</p>
        </div>
        <button appBoton [claro]="juego.guardada()" (click)="juego.pagina.set('local')">
          Jugar aquí
        </button>
      </section>
      <section>
        <div>
          <h2>Cada uno con su dispositivo</h2>
          <p>Crea una sala y comparte el código.</p>
        </div>
        <button
          appBoton
          [claro]="juego.guardada()"
          [disabled]="juego.conectando()"
          (click)="juego.creaSala()"
        >
          {{ juego.conectando() ? 'Conectando…' : 'Crear sala' }}
        </button>
      </section>
      <section>
        <div>
          <h2>Tengo un código</h2>
          <p>Entra en la sala de otra persona.</p>
        </div>
        <button appBoton [claro]="true" (click)="juego.pagina.set('unirse')">Unirme</button>
      </section>
    </app-plantilla-panel>
  `,
  styles: `
    section {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px 20px;
      padding-bottom: 20px;
      border-bottom: 2px solid var(--linea);
    }
    section:last-of-type {
      padding-bottom: 4px;
      border: 0;
    }
    section > div {
      flex: 1 1 220px;
    }
    section p {
      margin-top: 3px;
      color: var(--suave);
    }
    button {
      min-width: 168px;
    }
    .aviso {
      padding: 12px 16px;
      border-radius: 14px;
      background: var(--tinta);
      color: #fff;
    }
    @media (max-width: 480px) {
      button {
        width: 100%;
      }
    }
  `,
})
export class PaginaInicio {
  protected readonly juego = inject(Juego);
}
