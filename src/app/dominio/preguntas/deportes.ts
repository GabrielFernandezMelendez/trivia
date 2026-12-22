import { Pregunta } from './pregunta';

export const DEPORTES: readonly Pregunta[] = [
  {
    texto: '¿Quién ganó el Mundial de fútbol de 2026?',
    correcta: 'España',
    falsas: ['Argentina', 'Francia', 'Inglaterra'],
    porque: 'España ganó 1-0 a Argentina en la prórroga.',
  },
  {
    texto: '¿Quién marcó el gol de la final del Mundial 2026?',
    correcta: 'Ferran Torres',
    falsas: ['Lamine Yamal', 'Mikel Oyarzabal', 'Dani Olmo'],
    porque: 'Lo marcó en la segunda parte de la prórroga.',
  },
  {
    texto: '¿Quién fue el mejor jugador del Mundial 2026?',
    correcta: 'Rodri',
    falsas: ['Messi', 'Mbappé', 'Lamine Yamal'],
    porque: 'Messi fue Balón de Plata y Mbappé, de Bronce.',
  },
  {
    texto: '¿Quién ganó la Bota de Oro del Mundial 2026?',
    correcta: 'Kylian Mbappé',
    falsas: ['Lionel Messi', 'Erling Haaland', 'Jude Bellingham'],
    porque: 'Marcó 10 goles y repitió el premio de 2022.',
  },
  {
    texto: '¿Quién ganó el Tour de Francia 2026?',
    correcta: 'Tadej Pogačar',
    falsas: ['Jonas Vingegaard', 'Remco Evenepoel', 'Juan Ayuso'],
    porque: 'Fue su quinto Tour, los mismos que Induráin.',
  },
  {
    texto: '¿En qué deporte ganó Oriol Cardona el oro en los Juegos de Invierno de 2026?',
    correcta: 'Esquí de montaña',
    falsas: ['Snowboard', 'Biatlón', 'Patinaje'],
    porque: 'Fue el primer oro español en invierno desde 1972.',
  },
  {
    texto: '¿Quién ganó Roland Garros masculino en 2026?',
    correcta: 'Alexander Zverev',
    falsas: ['Carlos Alcaraz', 'Jannik Sinner', 'Novak Djokovic'],
    porque: 'En el cuadro femenino ganó Mirra Andreeva.',
  },
  {
    texto: '¿Qué equipo ganó la Champions League masculina en 2026?',
    correcta: 'PSG',
    falsas: ['Arsenal', 'Bayern', 'Real Madrid'],
    porque: 'Ganó en los penaltis al Arsenal y repitió título.',
  },
  {
    texto: '¿Quién se convirtió en 2026 en el campeón más joven de la Fórmula 1?',
    correcta: 'Kimi Antonelli',
    falsas: ['Oscar Piastri', 'Lando Norris', 'Isack Hadjar'],
    porque: 'El italiano corre para Mercedes.',
  },
  {
    texto: '¿Cuántas selecciones jugaron el Mundial 2026?',
    correcta: '48',
    falsas: ['32', '40', '64'],
    porque: 'Hasta 2022 jugaban 32.',
  },
  {
    texto: '¿Cuántos jugadores por equipo hay en pista en un partido de baloncesto?',
    correcta: '5',
    falsas: ['6', '7', '4'],
    porque: 'En la modalidad olímpica 3x3 son tres.',
  },
  {
    texto: '¿Cuánto mide un maratón?',
    correcta: '42,195 km',
    falsas: ['40 km', '41,5 km', '45 km'],
    porque: 'La distancia se fijó a partir de los Juegos de Londres de 1908.',
  },
  {
    texto: '¿Cuántos puntos vale un ensayo en rugby XV?',
    correcta: '5',
    falsas: ['3', '7', '4'],
    porque: 'La conversión posterior suma otros 2.',
  },
];
