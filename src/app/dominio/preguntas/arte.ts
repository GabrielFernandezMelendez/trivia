import { Pregunta } from './pregunta';

export const ARTE: readonly Pregunta[] = [
  {
    texto: '¿Quién ganó el Nobel de Literatura en 2026?',
    correcta: 'Anne Carson',
    falsas: ['Haruki Murakami', 'László Krasznahorkai', 'Han Kang'],
    porque: 'La poeta canadiense ya tenía el Princesa de Asturias desde 2020.',
  },
  {
    texto: '¿Quién ganó el Premio Cervantes 2026?',
    correcta: 'Cristina Fernández Cubas',
    falsas: ['Gonzalo Celorio', 'Luis Landero', 'Cristina Peri Rossi'],
    porque: 'Es la séptima mujer que lo recibe.',
  },
  {
    texto: '¿Quién ganó el Premio Planeta 2026?',
    correcta: 'Isabel Allende',
    falsas: ['Juan del Val', 'Paloma Sánchez-Garnica', 'Sonsoles Ónega'],
    porque: 'La novela vuelve al universo de «La casa de los espíritus».',
  },
  {
    texto: '¿Quién recibió el Princesa de Asturias de las Letras 2026?',
    correcta: 'Julian Barnes',
    falsas: ['Ian McEwan', 'Eduardo Mendoza', 'Salman Rushdie'],
    porque: 'El autor británico escribió «El loro de Flaubert».',
  },
  {
    texto: '¿Quién escribió «La Regenta»?',
    correcta: 'Leopoldo Alas «Clarín»',
    falsas: ['Benito Pérez Galdós', 'Emilia Pardo Bazán', 'Juan Valera'],
    porque: 'Vetusta, la ciudad de la novela, está inspirada en Oviedo.',
  },
  {
    texto: '¿Quién pintó «Las meninas»?',
    correcta: 'Velázquez',
    falsas: ['Goya', 'El Greco', 'Murillo'],
    porque: 'Es de 1656 y está en el Museo del Prado.',
  },
  {
    texto: '¿Dónde está el «Guernica» de Picasso?',
    correcta: 'Museo Reina Sofía',
    falsas: ['Museo del Prado', 'Museo Thyssen', 'MoMA'],
    porque: 'Llegó a España en 1981 y al Reina Sofía en 1992.',
  },
  {
    texto: '¿Quién pintó «La noche estrellada»?',
    correcta: 'Van Gogh',
    falsas: ['Monet', 'Cézanne', 'Gauguin'],
    porque: 'La pintó en 1889 en Saint-Rémy.',
  },
  {
    texto: '¿Cómo se llama el caballo de don Quijote?',
    correcta: 'Rocinante',
    falsas: ['Babieca', 'Bucéfalo', 'Clavileño'],
    porque: 'Babieca era el del Cid.',
  },
  {
    texto: '¿Quién escribió «Cien años de soledad»?',
    correcta: 'Gabriel García Márquez',
    falsas: ['Mario Vargas Llosa', 'Julio Cortázar', 'Juan Rulfo'],
    porque: 'Se publicó en 1967.',
  },
  {
    texto: '¿Quién esculpió el «David» de Florencia?',
    correcta: 'Miguel Ángel',
    falsas: ['Donatello', 'Bernini', 'Rodin'],
    porque:
      'Donatello y Bernini también hicieron un David, pero el célebre de mármol es de Miguel Ángel.',
  },
  {
    texto: '¿Quién escribió «Frankenstein»?',
    correcta: 'Mary Shelley',
    falsas: ['Bram Stoker', 'Edgar Allan Poe', 'Emily Brontë'],
    porque: 'Se publicó en 1818.',
  },
];
