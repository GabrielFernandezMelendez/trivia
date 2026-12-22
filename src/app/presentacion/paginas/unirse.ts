import { Component, inject, signal } from '@angular/core';
import { Juego } from '../../aplicacion/juego';
import { LARGO_CODIGO, leeCodigo } from '../../aplicacion/protocolo';
import { BotonAtomo } from '../atomos/boton';
import { PlantillaPanel } from './plantilla-panel';

@Component({
  selector: 'app-pagina-unirse',
  imports: [BotonAtomo, PlantillaPanel],
  template: `
    <app-plantilla-panel
      titulo="Unirme a una sala"
      subtitulo="Escribe el código de quien la creó."
      [estrecho]="true"
    >
      <form id="entrar" (submit)="entra($event)">
        <label for="codigo">Código de la sala</label>
        <input
          id="codigo"
          [value]="codigo()"
          [maxLength]="largo + 1"
          autocomplete="off"
          autocapitalize="characters"
          spellcheck="false"
          [attr.aria-invalid]="!!error()"
          aria-describedby="error"
          (input)="codigo.set($any($event.target).value.toUpperCase())"
        />
        <p id="error" role="alert">{{ error() }}</p>
      </form>
      <ng-container pie>
        <button appBoton type="submit" form="entrar" [disabled]="juego.conectando()">
          {{ juego.conectando() ? 'Conectando…' : 'Entrar' }}
        </button>
        <button appBoton [claro]="true" (click)="juego.sale()">Volver</button>
      </ng-container>
    </app-plantilla-panel>
  `,
  styles: `
    label {
      font-weight: 800;
    }
    input {
      display: block;
      width: 100%;
      height: 72px;
      margin-top: 8px;
      border: 3px solid var(--linea);
      border-radius: 18px;
      background: #fff;
      font: 400 38px/1 var(--titular);
      letter-spacing: 0.2em;
      text-align: center;
    }
    p {
      min-height: 1.4em;
      margin-top: 8px;
      color: #b01a28;
      font-weight: 800;
    }
  `,
})
export class PaginaUnirse {
  protected readonly juego = inject(Juego);
  protected readonly largo = LARGO_CODIGO;
  protected readonly codigo = signal(this.juego.codigoPedido() ?? '');
  private readonly malEscrito = signal(false);
  protected readonly error = () =>
    this.malEscrito() ? `El código tiene ${LARGO_CODIGO} letras o números.` : this.juego.aviso();

  protected entra(e: Event): void {
    e.preventDefault();
    const codigo = leeCodigo(this.codigo());
    this.malEscrito.set(!codigo);
    if (codigo) void this.juego.entraEnSala(codigo);
  }
}
