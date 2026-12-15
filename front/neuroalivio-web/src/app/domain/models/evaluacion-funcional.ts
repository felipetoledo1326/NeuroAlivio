import { TipoEvaluacion } from '../enums';

export interface EvaluacionFuncional {
  id: string;
  pacienteId: string;
  fecha: Date;
  tipo: TipoEvaluacion;
  equilibrioPiesJuntos: number;
  equilibrioSemitandem: number;
  equilibrioTandem: number;
  marcha4m: number;
  levantarseSilla: number;
  velocidadMarcha6mSegundos: number;
  tugSegundos: number;
  sitToStand30s: number;
  evaBasal: number;
  caidasUltimoAnio: number;
  demencia: boolean;
  tiempoCaminaSinAyudaMin: number;
}
