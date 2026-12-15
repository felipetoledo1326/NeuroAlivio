export abstract class CalendarioPort {
  /** URL personal de suscripción iCal para el calendario del teléfono. */
  abstract urlSuscripcion(): Promise<string>;
  /** Genera una URL nueva; la anterior deja de funcionar. */
  abstract rotarUrl(): Promise<string>;
}
