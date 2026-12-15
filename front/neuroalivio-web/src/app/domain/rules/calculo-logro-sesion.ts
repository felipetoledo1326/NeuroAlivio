import { EstadoLogro } from '../enums';

export class CalculoLogroSesion {
  /** Completo=1, Parcial=0.5, NoRealizado=0. Promedio de la sesión (0-1); 0 si no hay ejercicios. */
  static porcentaje(logros: EstadoLogro[]): number {
    if (logros.length === 0) return 0;
    const pesos: Record<EstadoLogro, number> = {
      [EstadoLogro.Completo]: 1,
      [EstadoLogro.Parcial]: 0.5,
      [EstadoLogro.NoRealizado]: 0,
    };
    return logros.reduce((s, l) => s + pesos[l], 0) / logros.length;
  }
}
