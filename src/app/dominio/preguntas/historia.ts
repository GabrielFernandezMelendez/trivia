import { Pregunta } from './pregunta';

export const HISTORIA: readonly Pregunta[] = [
  {
    texto:
      'Artemis II llevó personas al entorno de la Luna en 2026. ¿Qué misión había sido la última en hacerlo?',
    correcta: 'Apolo 17',
    falsas: ['Apolo 11', 'Apolo 13', 'Skylab 4'],
    porque: 'Apolo 17 voló en diciembre de 1972.',
  },
  {
    texto:
      'En 2026 se cumplieron 250 años de la independencia de Estados Unidos. ¿En qué año se declaró?',
    correcta: '1776',
    falsas: ['1789', '1765', '1812'],
    porque: 'La Declaración se aprobó el 4 de julio de 1776.',
  },
  {
    texto: 'En 2026 se cumplieron 40 años de la entrada de España en la CEE. ¿En qué año entró?',
    correcta: '1986',
    falsas: ['1982', '1992', '1978'],
    porque: 'España y Portugal entraron el 1 de enero de 1986.',
  },
  {
    texto: 'En 2026 se cumplieron 40 años de un accidente nuclear. ¿Cuál?',
    correcta: 'Chernóbil',
    falsas: ['Fukushima', 'Three Mile Island', 'Kyshtym'],
    porque: 'Ocurrió el 26 de abril de 1986.',
  },
  {
    texto: '¿En qué año murió Antoni Gaudí, cuyo centenario se conmemoró en 2026?',
    correcta: '1926',
    falsas: ['1906', '1936', '1916'],
    porque: 'Murió en Barcelona tras ser atropellado por un tranvía.',
  },
  {
    texto: '¿En qué año cayó el Muro de Berlín?',
    correcta: '1989',
    falsas: ['1991', '1987', '1985'],
    porque: 'Se abrió la noche del 9 de noviembre.',
  },
  {
    texto: '¿Quién lideró a los astures en la batalla de Covadonga?',
    correcta: 'Don Pelayo',
    falsas: ['Favila', 'Alfonso II', 'Fruela I'],
    porque: 'La batalla se suele fechar en el año 722.',
  },
  {
    texto: '¿En qué año se aprobó en referéndum la Constitución española vigente?',
    correcta: '1978',
    falsas: ['1975', '1977', '1981'],
    porque: 'El referéndum fue el 6 de diciembre de 1978.',
  },
  {
    texto: '¿Quién fue el primer emperador romano?',
    correcta: 'Augusto',
    falsas: ['Julio César', 'Nerón', 'Trajano'],
    porque: 'Julio César fue dictador, pero nunca emperador.',
  },
  {
    texto: '¿En qué año empezó la Revolución francesa?',
    correcta: '1789',
    falsas: ['1799', '1776', '1804'],
    porque: 'La toma de la Bastilla fue el 14 de julio.',
  },
  {
    texto: '¿Qué civilización construyó Machu Picchu?',
    correcta: 'La inca',
    falsas: ['La maya', 'La azteca', 'La olmeca'],
    porque: 'Se levantó en el siglo XV, en el actual Perú.',
  },
  {
    texto: '¿Quién pisó la Luna por primera vez?',
    correcta: 'Neil Armstrong',
    falsas: ['Buzz Aldrin', 'Yuri Gagarin', 'Michael Collins'],
    porque: 'Fue el 20 de julio de 1969 (21 de julio en España).',
  },
  {
    texto: '¿Entre qué años fue la Primera Guerra Mundial?',
    correcta: '1914 y 1918',
    falsas: ['1912 y 1916', '1917 y 1921', '1905 y 1909'],
    porque: 'Terminó con el armisticio del 11 de noviembre de 1918.',
  },
];
