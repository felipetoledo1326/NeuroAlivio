export interface ComponentesSppb {
  equilibrioPiesJuntos: number; // 0-1
  equilibrioSemitandem: number; // 0-1
  equilibrioTandem: number; // 0-2
  marcha4m: number; // 0-4
  levantarseSilla: number; // 0-4
}

const LIMITES: Record<keyof ComponentesSppb, number> = {
  equilibrioPiesJuntos: 1,
  equilibrioSemitandem: 1,
  equilibrioTandem: 2,
  marcha4m: 4,
  levantarseSilla: 4,
};

export class CalculoSppb {
  /** Suma de los 5 componentes (0-12). Lanza si alguno está fuera de rango. */
  static total(c: ComponentesSppb): number {
    let suma = 0;
    for (const k of Object.keys(LIMITES) as (keyof ComponentesSppb)[]) {
      const v = c[k];
      if (!Number.isInteger(v) || v < 0 || v > LIMITES[k]) {
        throw new RangeError(`Componente SPPB '${k}' fuera de rango (0-${LIMITES[k]}): ${v}`);
      }
      suma += v;
    }
    return suma;
  }

  /** Velocidad de marcha en m/s para 6 m. */
  static velocidadMarcha6m(segundos: number): number {
    if (!(segundos > 0)) throw new RangeError('Los segundos deben ser mayores que 0');
    return 6 / segundos;
  }
}
