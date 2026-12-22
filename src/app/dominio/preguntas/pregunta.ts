/** Una pregunta con una sola respuesta correcta. Si `falsas` tiene un elemento, es de verdadero o falso. */
export interface Pregunta {
  readonly texto: string;
  readonly correcta: string;
  readonly falsas: readonly string[];
  /** Explicación breve que se muestra después de responder. */
  readonly porque: string;
  /** Punto del temario del que sale (solo en el curso). */
  readonly ref?: string;
}
