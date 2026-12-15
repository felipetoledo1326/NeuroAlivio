import { ProgramaVivifrail } from '../enums';

export interface CriteriosRiesgoCaidas {
  caidasUltimoAnio: number;
  tugSegundos: number;
  velocidadMarchaMs: number;
  demencia: boolean;
}

export interface ResultadoClasificacion {
  programa: ProgramaVivifrail;
  componenteE: boolean;
}

export class ClasificadorVivifrail {
  /** C2 si camina >= 30 min sin ayuda; C1 si menos. */
  static readonly UMBRAL_C2_MIN = 30;

  static tieneRiesgoCaidas(c: CriteriosRiesgoCaidas): boolean {
    return c.caidasUltimoAnio >= 2 || c.tugSegundos > 20 || c.velocidadMarchaMs < 0.8 || c.demencia;
  }

  static clasificar(
    sppb: number,
    tiempoCaminaSinAyudaMin: number,
    riesgo: CriteriosRiesgoCaidas,
  ): ResultadoClasificacion {
    if (!Number.isInteger(sppb) || sppb < 0 || sppb > 12) {
      throw new RangeError(`SPPB fuera de rango (0-12): ${sppb}`);
    }
    let programa: ProgramaVivifrail;
    if (sppb <= 3) programa = ProgramaVivifrail.A;
    else if (sppb <= 6) programa = ProgramaVivifrail.B;
    else if (sppb <= 9) {
      programa =
        tiempoCaminaSinAyudaMin >= ClasificadorVivifrail.UMBRAL_C2_MIN
          ? ProgramaVivifrail.C2
          : ProgramaVivifrail.C1;
    } else programa = ProgramaVivifrail.D;
    return { programa, componenteE: ClasificadorVivifrail.tieneRiesgoCaidas(riesgo) };
  }
}
