import { Pregunta } from './pregunta';

export const ESPECTACULOS: readonly Pregunta[] = [
  {
    texto: '¿Qué película ganó el Óscar a la mejor película en 2026?',
    correcta: 'Una batalla tras otra',
    falsas: ['Los pecadores', 'Hamnet', 'Frankenstein'],
    porque: 'La película de Paul Thomas Anderson se llevó seis estatuillas.',
  },
  {
    texto: '¿Qué película ganó el Goya a la mejor película en 2026?',
    correcta: 'Los domingos',
    falsas: ['Sirat', 'Sorda', 'Maspalomas'],
    porque: 'Alauda Ruiz de Azúa ganó también el Goya a la mejor dirección.',
  },
  {
    texto: '¿Qué país ganó Eurovisión 2026?',
    correcta: 'Bulgaria',
    falsas: ['Israel', 'Suecia', 'Finlandia'],
    porque: 'Ganó DARA con «Bangaranga».',
  },
  {
    texto: '¿Quién ganó el Óscar al mejor actor protagonista en 2026?',
    correcta: 'Michael B. Jordan',
    falsas: ['Leonardo DiCaprio', 'Timothée Chalamet', 'Ethan Hawke'],
    porque: 'Lo ganó por «Los pecadores».',
  },
  {
    texto: '¿Qué película ganó en 2026 el Óscar a la mejor película de animación?',
    correcta: 'Las guerreras k-pop',
    falsas: ['Zootrópolis 2', 'Elio', 'Arco'],
    porque: 'También ganó mejor canción original con «Golden».',
  },
  {
    texto: '¿Quién ganó el Óscar a la mejor actriz en 2026?',
    correcta: 'Jessie Buckley',
    falsas: ['Emma Stone', 'Renate Reinsve', 'Kate Hudson'],
    porque: 'La actriz irlandesa ganó por «Hamnet».',
  },
  {
    texto: '¿En qué ciudad se celebró la gala de los Goya 2026?',
    correcta: 'Barcelona',
    falsas: ['Granada', 'Valladolid', 'Sevilla'],
    porque: 'Fue la 40.ª edición de los premios.',
  },
  {
    texto: '¿Cómo se llama la cafetería de «Friends»?',
    correcta: 'Central Perk',
    falsas: ['Monk’s Café', 'Café Nervosa', 'Luke’s'],
    porque: 'El nombre juega con Central Park.',
  },
  {
    texto: '¿En qué pueblo ocurre «Stranger Things»?',
    correcta: 'Hawkins',
    falsas: ['Riverdale', 'Derry', 'Twin Peaks'],
    porque: 'Hawkins es un pueblo ficticio de Indiana.',
  },
  {
    texto: '¿Quién dirigió «Titanic»?',
    correcta: 'James Cameron',
    falsas: ['Steven Spielberg', 'Ridley Scott', 'Peter Jackson'],
    porque: 'Ganó 11 Óscar en 1998.',
  },
  {
    texto: '¿En qué ciudad se ambienta «Breaking Bad»?',
    correcta: 'Albuquerque',
    falsas: ['Phoenix', 'El Paso', 'Las Vegas'],
    porque: 'Está en Nuevo México.',
  },
  {
    texto: '¿Quién publicó el disco «Thriller»?',
    correcta: 'Michael Jackson',
    falsas: ['Prince', 'Queen', 'The Police'],
    porque: 'Salió en 1982 y es uno de los discos más vendidos de la historia.',
  },
  {
    texto: '¿Cuántas teclas tiene un piano estándar?',
    correcta: '88',
    falsas: ['76', '92', '100'],
    porque: 'Son 52 blancas y 36 negras.',
  },
];
