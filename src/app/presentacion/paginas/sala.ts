import { Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { Juego } from '../../aplicacion/juego';
import { LARGO_NOMBRE, limpiaNombre } from '../../aplicacion/protocolo';
import { ALMACEN } from '../../aplicacion/puertos/almacen';
import { COLORES, MAX_JUGADORES, MIN_JUGADORES } from '../../dominio/colores';
import { BotonAtomo } from '../atomos/boton';
import { QuesitosAtomo } from '../atomos/quesitos';
import { SelectorColorMolecula } from '../moleculas/selector-color';
import { AjustesPartidaOrganismo } from '../organismos/ajustes-partida';
import { PlantillaPanel } from './plantilla-panel';

const CLAVE = 'yo';

/** Sala de espera: código para compartir, quién ha llegado y elección de nombre y color. */
@Component({
  selector: 'app-pagina-sala',
  imports: [
    BotonAtomo,
    QuesitosAtomo,
    SelectorColorMolecula,
    AjustesPartidaOrganismo,
    PlantillaPanel,
  ],
  template: `
    @if (juego.sala(); as s) {
      <app-plantilla-panel
        [titulo]="'Sala ' + s.codigo"
        [subtitulo]="
          anfitrion()
            ? 'Comparte el código o el enlace. Deja esta pestaña abierta: aquí vive la partida.'
            : 'Ya estás dentro. La partida empieza cuando lo decida quien creó la sala.'
        "
      >
        <div class="compartir">
          <output aria-label="Código de la sala">{{ s.codigo }}</output>
          <button appBoton [claro]="true" (click)="copia()">
            {{ copiado() ? '¡Enlace copiado!' : 'Copiar enlace' }}
          </button>
          @if (enlaceVisible()) {
            <input
              readonly
              aria-label="Enlace de la sala"
              [value]="enlace()"
              (focus)="$any($event.target).select()"
            />
          }
        </div>

        <section>
          <h3>
            {{
              sentado()
                ? 'Tú'
                : anfitrion()
                  ? '¿Juegas desde esta pantalla?'
                  : 'Elige nombre y color'
            }}
          </h3>
          <form (submit)="sientate($event)">
            <app-selector-color
              [color]="color()"
              [de]="'tu ficha'"
              [ocupados]="ocupados()"
              [bloquea]="true"
              (elegido)="ponColor($event)"
            />
            <input
              id="mi-nombre"
              [value]="nombre()"
              [maxLength]="largo"
              placeholder="Tu nombre"
              aria-label="Tu nombre"
              autocomplete="nickname"
              (input)="nombre.set($any($event.target).value)"
            />
            <button appBoton type="submit" [claro]="sentado()" [disabled]="!puede()">
              {{ sentado() ? 'Guardar' : 'Entrar a jugar' }}
            </button>
            @if (anfitrion() && sentado()) {
              <button appBoton [claro]="true" (click)="juego.levantate()">Solo mostrar</button>
            }
          </form>
          @if (anfitrion() && !sentado()) {
            <p class="nota">
              Si no te apuntas, esta pantalla solo muestra el tablero, por ejemplo en un proyector.
            </p>
          }
        </section>

        <section>
          <div class="cabecera">
            <h3>{{ s.asientos.length }} de {{ max }} jugadores</h3>
            @if (anfitrion()) {
              <button type="button" [disabled]="s.asientos.length >= max" (click)="juego.ponCpu()">
                + Añadir CPU
              </button>
            }
          </div>
          <ol aria-live="polite">
            @for (a of s.asientos; track $index) {
              <li [class.fuera]="!a.conectado">
                <app-quesitos [color]="a.color" [ganados]="[]" />
                <span>{{ a.nombre }}{{ $index === juego.miAsiento() ? ' (tú)' : '' }}</span>
                @if (!a.conectado) {
                  <small>sin conexión</small>
                }
                @if (anfitrion() && $index !== juego.miAsiento()) {
                  <button
                    type="button"
                    [attr.aria-label]="'Quitar a ' + a.nombre"
                    (click)="juego.quita($index)"
                  >
                    ×
                  </button>
                }
              </li>
            } @empty {
              <li class="nadie">Aún no ha entrado nadie.</li>
            }
          </ol>
        </section>

        <app-ajustes-partida
          [reglas]="s.reglas"
          [fijo]="!anfitrion()"
          (reglasChange)="juego.cambiaReglas($event)"
        />

        <ng-container pie>
          @if (anfitrion()) {
            <button appBoton [disabled]="s.asientos.length < min" (click)="juego.empieza()">
              {{ s.asientos.length < min ? 'Faltan jugadores' : 'Empezar partida' }}
            </button>
          }
          <button appBoton [claro]="true" (click)="juego.sale()">
            {{ anfitrion() ? 'Cerrar sala' : 'Salir' }}
          </button>
        </ng-container>
      </app-plantilla-panel>
    }
  `,
  styles: `
    .compartir {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 14px 20px;
    }
    output {
      font: 400 clamp(44px, 9vw, 68px) / 1 var(--titular);
      letter-spacing: 0.1em;
    }
    h3 {
      margin-bottom: 8px;
    }
    form {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px;
    }
    input {
      flex: 1 1 160px;
      height: 54px;
      padding: 0 16px;
      border: 2px solid var(--linea);
      border-radius: 16px;
      background: #fff;
      font-weight: 800;
      font-size: 17px;
    }
    .compartir input {
      flex-basis: 100%;
      font-size: 14px;
    }
    .nota {
      margin-top: 8px;
      font-size: 14px;
      color: var(--suave);
    }
    .cabecera {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 8px;
    }
    .cabecera h3 {
      margin: 0;
    }
    .cabecera button {
      min-height: 44px;
      padding: 0 16px;
      border-radius: 14px;
      background: var(--linea);
      font-weight: 800;
    }
    ol {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 8px;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    li {
      display: flex;
      align-items: center;
      gap: 10px;
      min-height: 54px;
      padding: 5px 5px 5px 8px;
      border-radius: 27px 16px 16px 27px;
      background: #fff;
      box-shadow: inset 0 0 0 2px var(--linea);
      font-weight: 800;
    }
    li span {
      flex: 1;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    li button {
      width: 44px;
      height: 44px;
      font-size: 22px;
      color: var(--suave);
    }
    small {
      padding-right: 6px;
      color: #b01a28;
    }
    .nadie {
      grid-column: 1 / -1;
      padding-left: 18px;
      border-radius: 16px;
      color: var(--suave);
    }
  `,
})
export class PaginaSala {
  protected readonly juego = inject(Juego);
  private readonly almacen = inject(ALMACEN);
  protected readonly min = MIN_JUGADORES;
  protected readonly max = MAX_JUGADORES;
  protected readonly largo = LARGO_NOMBRE;

  private readonly antes = this.almacen.lee<{ nombre: string; color: number }>(CLAVE);
  protected readonly anfitrion = computed(() => this.juego.modo() === 'anfitrion');
  protected readonly sentado = computed(() => this.juego.miAsiento() !== null);
  protected readonly nombre = signal(this.antes?.nombre ?? '');
  protected readonly copiado = signal(false);
  protected readonly enlaceVisible = signal(false);
  protected readonly ocupados = computed(
    () => this.juego.sala()?.asientos.map((a) => a.color) ?? [],
  );
  private readonly preferido = signal(this.antes?.color ?? 0);

  /** El color elegido o, si otra persona se lo queda antes, el primero libre. */
  protected readonly color = linkedSignal(() => {
    const yo = this.juego.miAsiento();
    const s = this.juego.sala();
    if (yo !== null && s?.asientos[yo]) return s.asientos[yo].color;
    const libre = (c: number) => !this.ocupados().includes(c);
    return libre(this.preferido()) ? this.preferido() : COLORES.findIndex((_, i) => libre(i));
  });
  protected readonly puede = computed(
    () =>
      !!limpiaNombre(this.nombre()) &&
      this.color() >= 0 &&
      (this.sentado() || this.ocupados().length < MAX_JUGADORES),
  );
  protected readonly enlace = computed(
    () => `${location.origin}${location.pathname}?sala=${this.juego.sala()?.codigo ?? ''}`,
  );

  protected ponColor(c: number): void {
    this.preferido.set(c);
    if (this.sentado()) this.juego.sientate(this.nombre(), c);
    else this.color.set(c);
  }

  protected sientate(e: Event): void {
    e.preventDefault();
    if (!this.puede()) return;
    this.almacen.guarda(CLAVE, { nombre: limpiaNombre(this.nombre()), color: this.color() });
    this.juego.sientate(this.nombre(), this.color());
  }

  protected async copia(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.enlace());
      this.copiado.set(true);
      setTimeout(() => this.copiado.set(false), 2500);
    } catch {
      this.enlaceVisible.set(true);
    }
  }
}
