import { Injectable } from '@angular/core';
import {
  CalculoSppb,
  ClasificadorVivifrail,
  EvaluacionFuncional,
  ResultadoClasificacion,
} from '@domain/index';

@Injectable({ providedIn: 'root' })
export class ClasificarPaciente {
  ejecutar(e: EvaluacionFuncional): ResultadoClasificacion & { sppb: number } {
    const sppb = CalculoSppb.total({
      equilibrioPiesJuntos: e.equilibrioPiesJuntos,
      equilibrioSemitandem: e.equilibrioSemitandem,
      equilibrioTandem: e.equilibrioTandem,
      marcha4m: e.marcha4m,
      levantarseSilla: e.levantarseSilla,
    });
    const vm = CalculoSppb.velocidadMarcha6m(e.velocidadMarcha6mSegundos);
    const r = ClasificadorVivifrail.clasificar(sppb, e.tiempoCaminaSinAyudaMin, {
      caidasUltimoAnio: e.caidasUltimoAnio,
      tugSegundos: e.tugSegundos,
      velocidadMarchaMs: vm,
      demencia: e.demencia,
    });
    return { ...r, sppb };
  }
}
