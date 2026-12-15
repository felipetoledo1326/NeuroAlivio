import { ClasificarPaciente } from './clasificar-paciente.use-case';
import { GenerarReporteAvance } from './generar-reporte-avance.use-case';
import { ProgramaVivifrail, TipoEvaluacion, EvaluacionFuncional } from '@domain/index';

describe('ClasificarPaciente', () => {
  it('clasifica B+E', () => {
    const e: EvaluacionFuncional = {
      id: '1',
      pacienteId: 'p',
      fecha: new Date(),
      tipo: TipoEvaluacion.Ingreso,
      equilibrioPiesJuntos: 1,
      equilibrioSemitandem: 1,
      equilibrioTandem: 0,
      marcha4m: 2,
      levantarseSilla: 1,
      velocidadMarcha6mSegundos: 9,
      tugSegundos: 15,
      sitToStand30s: 8,
      evaBasal: 2,
      caidasUltimoAnio: 0,
      demencia: false,
      tiempoCaminaSinAyudaMin: 10,
    };
    const r = new ClasificarPaciente().ejecutar(e);
    expect(r.sppb).toBe(5);
    expect(r.programa).toBe(ProgramaVivifrail.B);
    expect(r.componenteE).toBeTrue(); // VM = 0,67 m/s
  });
});

describe('GenerarReporteAvance', () => {
  it('sin sesiones da 0', () => {
    expect(new GenerarReporteAvance().ejecutar([], 24).adherenciaPct).toBe(0);
  });
});
