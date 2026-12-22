import { Component, DestroyRef, computed, effect, inject, signal } from '@angular/core';
import { Juego } from '../../aplicacion/juego';
import { colorSector, contenido, nombreSector } from '../../dominio/categorias';
import { SEGUNDOS_PREGUNTA } from '../../dominio/partida';
import { BotonAtomo } from '../atomos/boton';
import { IconoAtomo } from '../atomos/icono';

@Component({
  selector: 'app-tarjeta-pregunta',
  imports: [BotonAtomo, IconoAtomo],
  template: `
    @if (datos(); as d) {
      <section [attr.aria-label]="'Pregunta de ' + d.categoria">
        <header [style.background]="d.color" [style.color]="d.tinta">
          <app-icono [nombre]="d.icono" />
          <span>{{ d.categoria }}</span>
          <small>{{ d.nota }}</small>
        </header>
        <div class="reloj" aria-hidden="true">
          <i [style.width.%]="d.resultado ? 0 : resta()"></i>
        </div>
        <h2>{{ d.pregunta.texto }}</h2>
        <div class="opciones">
          @for (o of d.pregunta.opciones; track $index) {
            <button
              type="button"
              [disabled]="!mio() || !!d.resultado"
              [class.bien]="d.resultado?.correcta === $index"
              [class.mal]="d.resultado && !d.resultado.acierto && d.resultado.elegida === $index"
              (click)="responde($index)"
            >
              <b>{{ $index + 1 }}</b><span>{{ o }}</span>
            </button>
          }
        </div>
        @if (d.resultado; as r) {
          <div class="resultado" role="status">
            <p>
              <strong>{{
                r.acierto
                  ? '¡Correcto!'
                  : r.elegida === null
                    ? 'Se acabó el tiempo'
                    : 'No es correcto'
              }}</strong>
              {{ r.porque }}
            </p>
            @if (mio()) {
              <button appBoton (click)="juego.actua({ tipo: 'seguir' })">Seguir</button>
            }
          </div>
        }
      </section>
    }
  `,
  host: { '(document:keydown)': 'tecla($event)' },
  styles: `
    section {
      position: absolute;
      left: 50%;
      bottom: 16px;
      translate: -50%;
      width: min(720px, calc(100% - 24px));
      max-height: 74%;
      overflow: auto;
      border-radius: 26px;
      background: var(--papel);
      box-shadow: 0 8px 0 #0003;
      animation: sube 0.3s ease-out;
    }
    @keyframes sube {
      from {
        transform: translateY(60px);
        opacity: 0;
      }
    }
    header {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 12px 20px;
      font: 400 20px/1.1 var(--titular);
    }
    header app-icono {
      font-size: 28px;
    }
    header span {
      flex: 1;
    }
    small {
      font: 800 14px/1.2 var(--texto);
    }
    .reloj {
      height: 8px;
      background: var(--linea);
    }
    .reloj i {
      display: block;
      height: 100%;
      background: var(--tinta);
    }
    h2 {
      padding: 18px 20px 14px;
      font: 800 clamp(18px, 2.6vw, 22px) / 1.3 var(--texto);
      text-wrap: balance;
    }
    .opciones {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
      padding: 0 20px 20px;
    }
    .opciones button {
      display: flex;
      align-items: center;
      gap: 12px;
      min-height: 56px;
      padding: 8px 14px;
      border-radius: 16px;
      background: #fff;
      box-shadow: inset 0 0 0 2px var(--linea);
      text-align: left;
      font-weight: 800;
      line-height: 1.2;
    }
    b {
      display: grid;
      place-items: center;
      flex: none;
      width: 30px;
      height: 30px;
      border-radius: 10px;
      background: var(--linea);
      font: 400 17px/1 var(--titular);
      color: var(--tinta);
    }
    .opciones button:enabled:hover {
      box-shadow: inset 0 0 0 3px var(--tinta);
    }
    .opciones .bien,
    .opciones .mal {
      color: #fff;
      box-shadow: none;
    }
    .opciones .bien {
      background: #1f7a3d;
    }
    .opciones .mal {
      background: #c4202f;
    }
    .bien b,
    .mal b {
      background: #fff;
    }
    .resultado {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 0 20px 20px;
    }
    .resultado p {
      flex: 1;
    }
    strong {
      display: block;
      font: 400 21px/1.2 var(--titular);
    }
    @media (max-width: 560px) {
      .opciones {
        grid-template-columns: minmax(0, 1fr);
        gap: 7px;
        padding: 0 14px 14px;
      }
      .opciones button {
        min-height: 48px;
      }
      h2 {
        padding: 12px 16px;
      }
      header {
        padding: 9px 16px;
      }
      .resultado {
        padding: 0 14px 14px;
      }
    }
  `,
})
export class TarjetaPreguntaOrganismo {
  protected readonly juego = inject(Juego);
  protected readonly mio = this.juego.esMiTurno;
  protected readonly resta = signal(100);

  protected readonly datos = computed(() => {
    const v = this.juego.vista();
    if (!v?.pregunta || this.juego.ocupada()) return null;
    const { pregunta, resultado, reglas, version } = v;
    return {
      version,
      pregunta,
      resultado,
      ...colorSector(pregunta.sector),
      categoria: nombreSector(pregunta.sector, reglas.cambia),
      icono: contenido(pregunta.sector, reglas.cambia),
      nota: pregunta.final
        ? 'Por la victoria'
        : pregunta.premio
          ? 'Por el quesito'
          : (pregunta.ref ?? ''),
    };
  });

  /** Versión de la pregunta que está corriendo; solo cambia al salir otra. */
  private readonly enMarcha = computed(() => {
    const d = this.datos();
    return d && !d.resultado ? d.version : null;
  });

  constructor() {
    let reloj: ReturnType<typeof setInterval> | undefined;
    const para = () => clearInterval(reloj);
    effect(() => {
      para();
      if (this.enMarcha() === null) return;
      const fin = Date.now() + SEGUNDOS_PREGUNTA * 1000;
      this.resta.set(100);
      reloj = setInterval(() => {
        const queda = Math.max(0, fin - Date.now());
        this.resta.set((queda / (SEGUNDOS_PREGUNTA * 1000)) * 100);
        if (queda > 0) return;
        para();
        this.responde(null);
      }, 100);
    });
    inject(DestroyRef).onDestroy(para);
  }

  protected responde(opcion: number | null): void {
    this.juego.actua({ tipo: 'responder', opcion });
  }

  protected tecla(e: KeyboardEvent): void {
    const d = this.datos();
    if (!d || (e.target as HTMLElement).closest('input')) return;
    const n = Number(e.key) - 1;
    if (!d.resultado && n >= 0 && n < d.pregunta.opciones.length) this.responde(n);
    else if (d.resultado && e.key === 'Enter' && !(e.target as HTMLElement).closest('button'))
      this.juego.actua({ tipo: 'seguir' });
  }
}
