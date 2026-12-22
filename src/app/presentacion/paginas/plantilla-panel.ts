import { Component, input } from '@angular/core';

/** Marco común de las pantallas previas a la partida. */
@Component({
  selector: 'app-plantilla-panel',
  template: `
    <main>
      <div class="panel" [class.estrecho]="estrecho()">
        <header>
          <h1>{{ titulo() }}</h1>
          <p>{{ subtitulo() }}</p>
        </header>
        <div class="cuerpo"><ng-content /></div>
        <footer><ng-content select="[pie]" /></footer>
      </div>
    </main>
  `,
  styles: `
    main {
      position: fixed;
      inset: 0;
      display: grid;
      padding: 20px 16px;
      overflow: auto;
    }
    .panel {
      width: min(860px, 100%);
      margin: auto;
      border-radius: 30px;
      background: var(--papel);
      box-shadow: 0 10px 0 #0003;
    }
    .estrecho {
      width: min(560px, 100%);
    }
    header {
      padding: 22px 28px;
      border-radius: 30px 30px 0 0;
      background: var(--acento);
      color: #fff;
    }
    h1 {
      font-size: clamp(32px, 6vw, 48px);
    }
    header p {
      margin-top: 4px;
    }
    .cuerpo {
      display: grid;
      gap: 20px;
      padding: 22px 28px;
    }
    footer {
      position: sticky;
      bottom: -20px;
      z-index: 4;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 14px;
      padding: 12px 28px 22px;
      border-radius: 0 0 30px 30px;
      background: var(--papel);
    }
    footer:empty {
      display: none;
    }
    @media (max-width: 560px) {
      footer {
        gap: 10px;
      }
      footer ::ng-deep button {
        padding-inline: 16px;
        font-size: 18px;
      }
      header,
      .cuerpo,
      footer {
        padding-inline: 18px;
      }
    }
  `,
})
export class PlantillaPanel {
  readonly titulo = input.required<string>();
  readonly subtitulo = input('');
  readonly estrecho = input(false);
}
