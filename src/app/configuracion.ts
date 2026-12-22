import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { ALMACEN } from './aplicacion/puertos/almacen';
import { CREA_CANAL } from './aplicacion/puertos/canal-red';
import { SONIDO } from './aplicacion/puertos/sonido';
import { AlmacenLocal } from './infraestructura/almacen/almacen-local';
import { CanalPeer } from './infraestructura/red/canal-peer';
import { SonidoWeb } from './infraestructura/sonido/sonido-web';

/** Servidor de presentación de PeerJS. Con {} se usa el público y gratuito. */
const leeOpciones = async () => (await fetch('red.json')).json();

/** Aquí se decide qué adaptador cumple cada puerto. */
export const configuracion: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    { provide: ALMACEN, useClass: AlmacenLocal },
    { provide: SONIDO, useClass: SonidoWeb },
    { provide: CREA_CANAL, useValue: () => new CanalPeer(leeOpciones) },
  ],
};
