// Prueba de punta a punta con navegadores reales: una partida local y una sala con tres dispositivos.
// Levanta la web compilada y un servidor PeerJS propio, así que no depende de servicios externos.
import { createReadStream, existsSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import assert from 'node:assert/strict';
import { PeerServer } from 'peer';
import { chromium } from 'playwright-core';

const WEB = 4310;
const PEER = 4311;
const RAIZ = 'dist/trivia/browser';
const FOTOS = process.env.FOTOS;
const TIPOS = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.woff2': 'font/woff2',
};
if (FOTOS) await mkdir(FOTOS, { recursive: true });

const web = createServer((req, res) => {
  const ruta = new URL(req.url, 'http://x').pathname;
  if (ruta === '/red.json') {
    res.setHeader('content-type', 'application/json');
    return res.end(
      JSON.stringify({ host: 'localhost', port: PEER, path: '/', config: { iceServers: [] } }),
    );
  }
  const f = join(RAIZ, ruta === '/' ? 'index.html' : ruta);
  if (!existsSync(f)) return res.writeHead(404).end();
  res.setHeader('content-type', TIPOS[extname(f)] ?? 'application/octet-stream');
  createReadStream(f).pipe(res);
}).listen(WEB, '127.0.0.1');
const peer = PeerServer({ port: PEER, host: '127.0.0.1', path: '/' });

const navegador = await chromium.launch({
  executablePath: process.env.CHROME,
  channel: process.env.CHROME ? undefined : 'chrome',
  args: [
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
    '--disable-features=WebRtcHideLocalIpsWithMdns',
  ],
});
const errores = [];
let racha = Infinity;
async function dispositivo(nombre, viewport = { width: 390, height: 780 }, dibuja = false) {
  const contexto = await navegador.newContext({ viewport, reducedMotion: 'reduce' });
  // Sin tarjeta gráfica, varias escenas 3D a la vez agotan la CPU: 5 fotogramas por segundo y,
  // salvo que se pida, sin llegar a dibujar. El resto (WebGL, animaciones, red) es el real.
  await contexto.addInitScript((dibuja) => {
    if (!dibuja) {
      const gl = WebGL2RenderingContext.prototype;
      gl.drawElements = gl.drawArrays = gl.drawElementsInstanced = () => {};
    }
    window.requestAnimationFrame = (f) => setTimeout(() => f(performance.now()), 200);
    window.cancelAnimationFrame = clearTimeout;
  }, dibuja);
  const p = await contexto.newPage();
  p.setDefaultTimeout(60_000);
  p.on('pageerror', (e) => errores.push(`${nombre}: ${e}`));
  p.on('console', (m) => m.type() === 'error' && errores.push(`${nombre}: ${m.text()}`));
  return p;
}
const foto = (p, n) => (FOTOS ? p.screenshot({ path: `${FOTOS}/${n}.png` }) : null);
const boton = (p, name) => p.getByRole('button', { name, exact: true });

/** Juega un turno completo en la pantalla de quien lo tiene. */
async function turno(p, fotos) {
  for (let aciertos = 0; ;) {
    await boton(p, 'Lanzar el dado').click();
    const casilla = p.locator('app-panel-accion .opciones button').first();
    await casilla.waitFor();
    if (fotos) await foto(p, `${fotos}-elige`);
    await casilla.click();
    // La casilla puede ser de pregunta, de «tira otra vez» o el centro.
    const opcion = p.locator('app-tarjeta-pregunta .opciones button').first();
    await opcion
      .or(boton(p, 'Lanzar el dado'))
      .or(p.getByText('Casilla central'))
      .first()
      .waitFor();
    if (await boton(p, 'Lanzar el dado').isVisible()) continue;
    if (await p.getByText('Casilla central').isVisible())
      await p.locator('app-panel-accion .opciones button').first().click();
    await opcion.waitFor();
    if (fotos) await foto(p, `${fotos}-pregunta`);
    await opcion.click();
    const bien = await p
      .getByText('¡Correcto!')
      .or(p.getByText('No es correcto'))
      .first()
      .textContent();
    if (fotos) await foto(p, `${fotos}-resultado`);
    await boton(p, 'Seguir').click();
    if (!bien.includes('¡Correcto!') || ++aciertos === racha) return;
  }
}

try {
  {
    console.log('— Un solo ordenador, 14 jugadores');
    const p = await dispositivo('local', { width: 1280, height: 760 }, true);
    await p.goto(`http://localhost:${WEB}/`);
    await p.waitForTimeout(1500);
    await foto(p, 'inicio');
    await boton(p, 'Jugar aquí').click();
    for (let i = 4; i < 14; i++) await p.getByRole('button', { name: 'Añadir jugador' }).click();
    await p.getByRole('button', { name: 'Añadir jugador', disabled: true }).waitFor();
    const nombres = [
      'Gabriel',
      'Lucía',
      'Marcos',
      'Noa',
      'Hugo',
      'Carla',
      'Iván',
      'Sara',
      'Pelayo',
      'Elena',
      'Dani',
      'Olaya',
      'Rubén',
      'Vera',
    ];
    for (const [i, n] of nombres.entries())
      await p.getByLabel(`Nombre del jugador ${i + 1}`, { exact: true }).fill(n);
    // Intercambio de color entre el primero y el último.
    await p.getByRole('button', { name: /^Color de Gabriel: Rojo/ }).click();
    await foto(p, 'local');
    await p.getByRole('button', { name: /^Negro/ }).click();
    await p.getByRole('button', { name: /^Color de Gabriel: Negro/ }).waitFor();
    await p.getByRole('button', { name: /^Color de Vera: Rojo/ }).waitFor();
    await boton(p, 'Empezar partida').click();
    await boton(p, 'Lanzar el dado').waitFor();
    await foto(p, 'local-dado');
    await turno(p, 'local');
    await p.locator('.turno', { hasText: 'Lucía' }).waitFor();
    // Recargar no pierde la partida.
    await p.reload();
    await boton(p, 'Continuar').click();
    await p.locator('.turno', { hasText: 'Lucía' }).waitFor();
    await boton(p, 'Lanzar el dado').waitFor();
    await p.context().close();
  }
  {
    console.log('— Sala por código, tres dispositivos');
    racha = 3;
    const ana = await dispositivo('ana', { width: 1280, height: 760 });
    await ana.goto(`http://localhost:${WEB}/`);
    await boton(ana, 'Crear sala').click();
    const codigo = await ana.getByLabel('Código de la sala').textContent();
    await ana.getByLabel('Tu nombre').fill('Ana');
    await boton(ana, 'Entrar a jugar').click();

    const luis = await dispositivo('luis');
    await luis.goto(`http://localhost:${WEB}/`);
    await boton(luis, 'Unirme').click();
    await luis.getByLabel('Código de la sala').fill('ZZZZZ');
    await boton(luis, 'Entrar').click();
    await luis.getByText('No hay ninguna sala').waitFor();
    await luis.getByLabel('Código de la sala').fill(codigo.toLowerCase());
    await boton(luis, 'Entrar').click();
    await luis.getByLabel('Tu nombre').fill('Luis');
    await boton(luis, 'Entrar a jugar').click();
    await luis.getByText('Luis (tú)').waitFor();
    await foto(luis, 'sala-movil');

    const eva = await dispositivo('eva');
    await eva.goto(`http://localhost:${WEB}/?sala=${codigo}`);
    await eva.getByLabel('Tu nombre').fill('Eva');
    await boton(eva, 'Entrar a jugar').click();
    await ana.getByText('Eva').waitFor();
    await foto(ana, 'sala');

    await boton(ana, 'Hasta 3 veces').click();
    await boton(ana, 'Empezar partida').click();
    await turno(ana);
    console.log('  juega Luis desde su móvil');
    await boton(luis, 'Lanzar el dado').waitFor();
    assert.equal(await boton(ana, 'Lanzar el dado').count(), 0);
    await turno(luis, 'movil');

    console.log('  Eva recarga y recupera su sitio');
    await boton(eva, 'Lanzar el dado').waitFor();
    await eva.reload();
    await boton(eva, 'Lanzar el dado').waitFor();
    await turno(eva);

    console.log('  Ana, que arbitra, recarga y la partida sigue');
    await boton(ana, 'Lanzar el dado').waitFor();
    await ana.reload();
    await luis.getByText('Reconectando').waitFor();
    await boton(ana, 'Continuar').click();
    await boton(ana, 'Lanzar el dado').waitFor();
    await luis.getByText('Reconectando').waitFor({ state: 'detached' });
    await turno(ana);
    await turno(luis);

    console.log('  Eva se va, la CPU juega por ella y vuelve desde otro dispositivo');
    await boton(eva, 'Lanzar el dado').waitFor();
    await eva.context().close();
    await boton(ana, 'Lanzar el dado').waitFor({ timeout: 180_000 });
    const eva2 = await dispositivo('eva2');
    await eva2.goto(`http://localhost:${WEB}/?sala=${codigo}`);
    await boton(eva2, 'Soy Eva').click();
    await eva2.getByText('La partida ya ha empezado').waitFor({ state: 'detached' });

    console.log('  Ana cierra la sala');
    await boton(ana, 'Salir').click();
    await luis.getByText('la ha cerrado').waitFor();
  }
  assert.deepEqual(errores, []);
  console.log('Todo correcto');
} catch (e) {
  console.error(e, errores);
  for (const c of navegador.contexts())
    for (const [i, p] of c.pages().entries())
      await p.screenshot({ path: `/tmp/fallo-${navegador.contexts().indexOf(c)}-${i}.png` });
  process.exitCode = 1;
} finally {
  await navegador.close();
  web.close();
  peer.close?.();
  setTimeout(() => process.exit(), 500);
}
