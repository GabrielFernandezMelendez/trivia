import { Component, effect, inject } from '@angular/core';
import { Juego } from './aplicacion/juego';
import { leeCodigo } from './aplicacion/protocolo';
import { LienzoTableroOrganismo } from './presentacion/organismos/lienzo-tablero';
import { PaginaInicio } from './presentacion/paginas/inicio';
import { PaginaLocal } from './presentacion/paginas/local';
import { PaginaPartida } from './presentacion/paginas/partida';
import { PaginaSala } from './presentacion/paginas/sala';
import { PaginaUnirse } from './presentacion/paginas/unirse';

@Component({
  selector: 'app-root',
  imports: [
    LienzoTableroOrganismo,
    PaginaInicio,
    PaginaLocal,
    PaginaPartida,
    PaginaSala,
    PaginaUnirse,
  ],
  template: `
    <app-lienzo-tablero />
    @switch (juego.pagina()) {
      @case ('inicio') {
        <app-pagina-inicio />
      }
      @case ('local') {
        <app-pagina-local />
      }
      @case ('unirse') {
        <app-pagina-unirse />
      }
      @case ('sala') {
        <app-pagina-sala />
      }
      @case ('partida') {
        <app-pagina-partida />
      }
    }
  `,
})
export class App {
  protected readonly juego = inject(Juego);

  constructor() {
    // Un enlace con ?sala=CÓDIGO lleva directo a esa sala.
    const codigo = leeCodigo(new URLSearchParams(location.search).get('sala') ?? '');
    if (codigo) {
      this.juego.pagina.set('unirse');
      void this.juego.entraEnSala(codigo);
    }
    // La dirección refleja la sala en la que se está, para que recargar vuelva a ella.
    effect(() => {
      const sala = this.juego.modo() === 'invitado' ? this.juego.sala()?.codigo : null;
      const pedida = this.juego.codigoPedido();
      const url = (sala ?? pedida) ? `?sala=${sala ?? pedida}` : location.pathname;
      history.replaceState(null, '', url);
    });
  }
}
