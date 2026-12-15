export abstract class CalendarioPort {
  /** URL de suscripción iCal para el calendario del teléfono. */
  abstract urlSuscripcion(): Promise<string>;
}
