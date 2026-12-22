import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app/app';
import { configuracion } from './app/configuracion';

bootstrapApplication(App, configuracion).catch((e) => console.error(e));
