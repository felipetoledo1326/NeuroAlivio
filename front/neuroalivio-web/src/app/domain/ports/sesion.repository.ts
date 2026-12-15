import { Sesion, SesionPreparacion } from '../models';

export abstract class SesionRepository {
  /** Registra la sesión; si no hay conexión puede dejarla en cola y resolver igualmente. */
  abstract registrar(sesion: Sesion): Promise<{ enCola: boolean }>;
  /** null si el paciente no existe, no es accesible o no tiene plan. */
  abstract preparar(pacienteId: string): Promise<SesionPreparacion | null>;
}
