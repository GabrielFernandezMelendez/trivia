import { ClaveCategoria } from '../categorias';
import { ARTE } from './arte';
import { CIENCIAS } from './ciencias';
import { DEPORTES } from './deportes';
import { ESPECTACULOS } from './espectaculos';
import { GEOGRAFIA } from './geografia';
import { HISTORIA } from './historia';
import { Pregunta } from './pregunta';
import { TUTOR } from './tutor';

export type Banco = Readonly<Record<ClaveCategoria, readonly Pregunta[]>>;

export const BANCO: Banco = {
  geo: GEOGRAFIA,
  esp: ESPECTACULOS,
  his: HISTORIA,
  art: ARTE,
  cie: CIENCIAS,
  dep: DEPORTES,
  tut: TUTOR,
};
