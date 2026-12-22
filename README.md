# La isla del trivial

Juego de preguntas en 3D para 2 a 14 jugadores. Se tira el dado, se elige casilla en una isla con forma de rueda y se responde para ganar los seis quesitos. Una de las categorías clásicas se sustituye por preguntas del curso de tutor e-learning.

## Cómo se juega

- **En un solo ordenador:** se escriben los nombres, se elige color y se juega por turnos. Cualquier jugador puede ser CPU.
- **Cada uno con su dispositivo:** alguien crea una sala y comparte el código de cinco caracteres o el enlace. También puede dejar su pantalla solo como tablero, por ejemplo en un proyector.

La partida se guarda en el navegador y se puede continuar tras recargar o cerrar.

## Desarrollo

Requiere Node 22 o superior.

```bash
npm install
npm start        # http://localhost:4200
npm test         # tests unitarios
npm run build    # compila en dist/
npm run e2e      # partidas reales en varios navegadores (necesita Chrome y haber compilado)
```

## Arquitectura

Hexagonal, con la interfaz en atomic design. Las dependencias van siempre hacia el dominio.

| Carpeta | Qué contiene |
| --- | --- |
| `dominio/` | Tablero, reglas, CPU y banco de preguntas. TypeScript puro. |
| `aplicacion/` | `Arbitro` (dueño de la partida), `Director` (encadena animaciones), `Juego` (señales para la interfaz) y los puertos. |
| `infraestructura/` | Adaptadores: Three.js, WebRTC con PeerJS, sonido y almacenamiento. |
| `presentacion/` | Átomos, moléculas, organismos y páginas. |

### Partidas online sin servidor propio

El navegador de quien crea la sala arbitra: valida cada acción y envía el estado al resto por WebRTC. El servidor público y gratuito de PeerJS solo presenta a los navegadores entre sí; las jugadas no pasan por él.

- **Quien crea la sala debe dejar la pestaña abierta.** Si la recarga, pulsa «Continuar» y los demás se reconectan solos.
- **Si alguien se desconecta,** pasados 12 segundos juega la CPU en su lugar hasta que vuelva. Puede volver con el mismo código, también desde otro dispositivo.
- **Algunas redes de empresa o de aula bloquean las conexiones directas.** Si pasa, sirve compartir datos desde un móvil.

Para usar un servidor PeerJS propio, basta con poner sus datos en `public/red.json`, por ejemplo `{ "host": "peer.midominio.es", "port": 443, "path": "/", "secure": true }`.

## Añadir preguntas

Cada categoría tiene su archivo en `src/app/dominio/preguntas/`:

```ts
{
  texto: '¿Cuándo se elabora el guion didáctico?',
  correcta: 'Antes de crear el recurso',
  falsas: ['Después de crear el recurso', 'Solo si hay vídeo', 'Al terminar el curso'],
  porque: 'Primero se decide qué se debe aprender y luego se crea el recurso.',
  ref: 'UD2 · 7', // opcional
}
```

Con una sola opción falsa se muestra como verdadero o falso. `npm test` avisa si hay opciones repetidas.

## Publicación

Al fusionar en `main`, GitHub Actions pasa los tests y publica en GitHub Pages. La primera vez hay que activar **Settings → Pages → Source: GitHub Actions**.
