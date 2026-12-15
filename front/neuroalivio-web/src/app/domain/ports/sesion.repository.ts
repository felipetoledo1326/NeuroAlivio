import { Sesion } from '../models';

export abstract class SesionRepository {
  /** Registra la sesión; si no hay conexión puede dejarla en cola y resolver igualmente. */
  abstract registrar(sesion: Sesion): Promise<{ enCola: boolean }>;
}
