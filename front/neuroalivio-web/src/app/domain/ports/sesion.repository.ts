import { Sesion, SesionPreparacion } from '../models';

export abstract class SesionRepository {
  /**
   * Registra la sesión. Sin conexión: si `permitirCola` la deja en cola y resuelve igualmente; si no, el error se propaga
   * (Configuración → «Trabajo sin conexión» desactivado).
   */
  abstract registrar(sesion: Sesion, permitirCola: boolean): Promise<{ enCola: boolean }>;
  /** null si el paciente no existe, no es accesible o no tiene plan. */
  abstract preparar(pacienteId: string): Promise<SesionPreparacion | null>;
}
