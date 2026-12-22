import { Component, DestroyRef, computed, inject } from '@angular/core';
import { Juego } from '../../aplicacion/juego';
import { BotonAtomo } from '../atomos/boton';
import { MarcadorOrganismo } from '../organismos/marcador';
import { PanelAccionOrganismo } from '../organismos/panel-accion';
import { PodioOrganismo } from '../organismos/podio';
import { TarjetaPreguntaOrganismo } from '../organismos/tarjeta-pregunta';
import { COLORES } from '../../dominio/colores';

@Component({
  selector: 'app-pagina-partida',
  imports: [
    BotonAtomo,
    MarcadorOrganismo,
    PanelAccionOrganismo,
    PodioOrganismo,
    TarjetaPreguntaOrganismo,
  ],
  template: `
    @if (juego.vista(); as v) {
      @if (v.fase !== 'fin') {
        <app-marcador [jugadores]="v.jugadores" [turno]="v.turno" [ausentes]="ausentes()" />
        <div class="turno">
          <i [style.background]="colores[v.jugadores[v.turno].color].color"></i>Turno de
          {{ v.jugadores[v.turno].nombre }}
        </div>
        <div class="utiles">
          <button type="button" [attr.aria-pressed]="juego.mapa()" (click)="juego.alternaMapa()">
            Mapa
          </button>
          @if (hayCpu() && juego.arbitra()) {
            <button
              type="button"
              aria-label="Velocidad de la CPU"
              (click)="juego.cambiaVelocidad()"
            >
              CPU x{{ juego.velocidad() }}
            </button>
          }
          <button
            type="button"
            [attr.aria-pressed]="juego.silencio()"
            (click)="juego.alternaSonido()"
          >
            Silenciar
          </button>
          @if (juego.modo() === 'anfitrion' && !juego.esMiTurno()) {
            <button type="button" (click)="juego.saltaTurno()">Saltar turno</button>
          }
          <button type="button" (click)="juego.sale()">Salir</button>
        </div>
      }
      <app-panel-accion />
      <app-tarjeta-pregunta />
      <app-podio />
    }
    @if (juego.numero(); as n) {
      <div class="numero" aria-live="polite">{{ n }}</div>
    }
    @if (juego.cartel(); as c) {
      <div class="cartel" role="status" [style.background]="c.color" [style.color]="c.tinta">
        {{ c.texto }}
      </div>
    }
    @if (juego.reconectando()) {
      <div class="red" role="alert">Se ha perdido la conexión con la sala. Reconectando…</div>
    } @else if (libres().length) {
      <div class="reclamar" role="dialog" aria-labelledby="reclamar">
        <h2 id="reclamar">La partida ya ha empezado</h2>
        <p>Si eres una de estas personas, recupera tu sitio:</p>
        <div>
          @for (a of libres(); track a.i) {
            <button
              type="button"
              [style.background]="colores[a.color].color"
              [style.color]="colores[a.color].tinta"
              (click)="juego.reclama(a.i)"
            >
              Soy {{ a.nombre }}
            </button>
          }
        </div>
        <button appBoton [claro]="true" (click)="juego.soloMira.set(true)">Solo mirar</button>
      </div>
    }
  `,
  styles: `
    :host {
      position: fixed;
      inset: 0;
      pointer-events: none;
    }
    :host > * {
      pointer-events: auto;
    }
    app-marcador {
      pointer-events: none;
    }
    .turno {
      position: absolute;
      top: 12px;
      left: 50%;
      translate: -50%;
      display: flex;
      align-items: center;
      gap: 10px;
      max-width: calc(100% - 340px);
      padding: 8px 20px;
      border-radius: 22px;
      background: var(--papel);
      box-shadow: 0 4px 0 #0002;
      font: 400 21px/1.1 var(--titular);
    }
    .turno i {
      flex: none;
      width: 22px;
      height: 22px;
      border-radius: 50%;
      box-shadow: inset 0 0 0 2px #0003;
    }
    .utiles {
      position: absolute;
      right: 12px;
      bottom: 12px;
      display: grid;
      gap: 8px;
    }
    .utiles button {
      height: 46px;
      padding: 0 12px;
      border-radius: 16px;
      background: var(--papel);
      font-weight: 800;
      font-size: 14px;
      box-shadow: 0 3px 0 #0003;
    }
    .utiles [aria-pressed='true'] {
      background: var(--tinta);
      color: #fff;
    }
    .numero {
      position: absolute;
      left: 50%;
      top: 32%;
      translate: -50% -50%;
      font: 400 clamp(90px, 18vw, 170px) / 1 var(--titular);
      color: #fff;
      -webkit-text-stroke: 10px var(--tinta);
      paint-order: stroke fill;
      pointer-events: none;
      animation: salta 0.5s cubic-bezier(0.2, 1.8, 0.4, 1);
    }
    .cartel {
      position: absolute;
      left: 0;
      right: 0;
      top: 36%;
      translate: 0 -50%;
      padding: 14px 16px;
      text-align: center;
      font: 400 clamp(30px, 6vw, 58px) / 1.05 var(--titular);
      pointer-events: none;
      animation: entra 0.35s ease-out;
    }
    @keyframes salta {
      from {
        transform: scale(0.2);
      }
    }
    @keyframes entra {
      from {
        transform: translateX(-100%);
      }
    }
    .red {
      position: absolute;
      inset: 0 0 auto;
      padding: 12px 16px;
      background: var(--acento);
      color: #fff;
      text-align: center;
      font-weight: 800;
    }
    .reclamar {
      position: absolute;
      left: 50%;
      top: 50%;
      translate: -50% -50%;
      display: grid;
      gap: 14px;
      width: min(480px, calc(100% - 32px));
      padding: 24px;
      border-radius: 28px;
      background: var(--papel);
      box-shadow: 0 8px 0 #0003;
    }
    .reclamar h2 {
      font-size: 28px;
    }
    .reclamar div {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .reclamar div button {
      min-height: 46px;
      padding: 0 16px;
      border-radius: 16px;
      font-weight: 800;
      box-shadow: inset 0 0 0 2px #0002;
    }
    @media (max-width: 640px) {
      .turno {
        display: none;
      }
      .utiles {
        right: 8px;
        bottom: auto;
        top: 70px;
        display: flex;
        flex-wrap: wrap;
        justify-content: flex-end;
        gap: 6px;
      }
      .utiles button {
        height: 44px;
        padding: 0 10px;
      }
    }
  `,
})
export class PaginaPartida {
  protected readonly juego = inject(Juego);
  protected readonly colores = COLORES;
  protected readonly hayCpu = computed(
    () => this.juego.vista()?.jugadores.some((j) => j.cpu) ?? false,
  );
  protected readonly ausentes = computed(
    () => this.juego.sala()?.asientos.flatMap((a, i) => (a.conectado ? [] : [i])) ?? [],
  );
  /** Asientos que puede recuperar quien entra con la partida empezada. */
  protected readonly libres = computed(() => {
    const j = this.juego;
    if (j.modo() !== 'invitado' || j.miAsiento() !== null || j.soloMira()) return [];
    return (j.sala()?.asientos ?? []).flatMap((a, i) =>
      a.conectado || a.cpu ? [] : [{ ...a, i }],
    );
  });

  constructor() {
    // Que el móvil no se apague esperando el turno.
    let bloqueo: WakeLockSentinel | null = null;
    const pide = async () => {
      if (document.hidden) return;
      bloqueo = (await navigator.wakeLock?.request('screen').catch(() => null)) ?? null;
    };
    void pide();
    document.addEventListener('visibilitychange', pide);
    inject(DestroyRef).onDestroy(() => {
      document.removeEventListener('visibilitychange', pide);
      void bloqueo?.release();
    });
  }
}
