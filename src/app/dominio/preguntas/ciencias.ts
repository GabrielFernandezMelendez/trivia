import { Pregunta } from './pregunta';

export const CIENCIAS: readonly Pregunta[] = [
  {
    texto: '¿Cómo se llama la nave que llevó a la tripulación de Artemis II alrededor de la Luna?',
    correcta: 'Orion',
    falsas: ['Dragon', 'Starliner', 'Soyuz'],
    porque: 'Amerizó en el Pacífico el 10 de abril de 2026.',
  },
  {
    texto: '¿Quién fue la primera mujer en volar alrededor de la Luna, en 2026?',
    correcta: 'Christina Koch',
    falsas: ['Jessica Meir', 'Samantha Cristoforetti', 'Peggy Whitson'],
    porque: 'Era especialista de misión en Artemis II.',
  },
  {
    texto: 'El Nobel de Medicina 2026 premió la optogenética. ¿Con qué controla las neuronas?',
    correcta: 'Con luz',
    falsas: ['Con sonido', 'Con imanes', 'Con calor'],
    porque: 'Lo ganaron Deisseroth, Hegemann y Nagel.',
  },
  {
    texto:
      'El Nobel de Física 2026 premió a Francis Halzen por IceCube. ¿Qué detecta este observatorio?',
    correcta: 'Neutrinos',
    falsas: ['Ondas gravitacionales', 'Exoplanetas', 'Antimateria'],
    porque: 'Está enterrado en el hielo de la Antártida.',
  },
  {
    texto:
      'Tras el de agosto de 2026, ¿cuándo será el siguiente eclipse total de Sol visible en España?',
    correcta: 'El 2 de agosto de 2027',
    falsas: ['El 26 de enero de 2028', 'El 12 de agosto de 2030', 'El 3 de septiembre de 2053'],
    porque: 'El de enero de 2028 será anular, no total.',
  },
  {
    texto: '¿Qué símbolo químico tiene el oro?',
    correcta: 'Au',
    falsas: ['Ag', 'Or', 'Go'],
    porque: 'Viene del latín «aurum».',
  },
  {
    texto: '¿Cuál es el planeta más grande del sistema solar?',
    correcta: 'Júpiter',
    falsas: ['Saturno', 'Neptuno', 'Urano'],
    porque: 'Su diámetro es unas 11 veces el de la Tierra.',
  },
  {
    texto: '¿Cuántos huesos tiene normalmente una persona adulta?',
    correcta: '206',
    falsas: ['186', '226', '306'],
    porque: 'Al nacer tenemos más: algunos se fusionan al crecer.',
  },
  {
    texto: '¿Qué gas absorben las plantas en la fotosíntesis?',
    correcta: 'Dióxido de carbono',
    falsas: ['Oxígeno', 'Nitrógeno', 'Hidrógeno'],
    porque: 'Con agua y luz lo transforman en azúcares y liberan oxígeno.',
  },
  {
    texto: '¿Cuál es el mineral más duro en la escala de Mohs?',
    correcta: 'El diamante',
    falsas: ['El cuarzo', 'El topacio', 'El corindón'],
    porque: 'Tiene un 10, el máximo.',
  },
  {
    texto: '¿A qué velocidad viaja aproximadamente la luz en el vacío?',
    correcta: '300.000 km/s',
    falsas: ['150.000 km/s', '30.000 km/s', '1.000.000 km/s'],
    porque: 'El valor exacto es 299.792,458 km/s.',
  },
  {
    texto: '¿Qué orgánulo produce la mayor parte de la energía de la célula?',
    correcta: 'La mitocondria',
    falsas: ['El ribosoma', 'El núcleo', 'El lisosoma'],
    porque: 'Produce ATP mediante la respiración celular.',
  },
  {
    texto: '¿Cuántos bits tiene un byte?',
    correcta: '8',
    falsas: ['4', '16', '10'],
    porque: 'Con 8 bits se representan 256 valores.',
  },
];
