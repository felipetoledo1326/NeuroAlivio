import { ReportePaciente } from '../models/reporte';
import { RedactorResumen } from './redactor-resumen';

const base: ReportePaciente = {
  pacienteId: 'p', nombre: 'Ana', edad: 80, diagnostico: null, programa: 'B', componenteE: true, semana: 4,
  duracionCiclo: 12, periodo: 'todo', sesionesRealizadas: 6, sesionesProgramadas: 10,
  sppb: { inicial: 4, actual: 6 }, velocidadMarchaMs: { inicial: 0.6, actual: 0.7 }, sitToStand: { inicial: null, actual: null },
  tug: [{ fecha: '2026-01-01', tipo: 'Ingreso', segundos: 22 }], adherenciaSemanal: [], evaPorSesion: [], logroPorBloque: [],
  metaAdherencia: 0.8, umbralVelocidadMarcha: 0.8, umbralTug: 20,
};

describe('RedactorResumen', () => {
  it('resume y reporta la mejora del SPPB', () => {
    const t = RedactorResumen.resumen(base);
    expect(t).toContain('semana 4 de 12');
    expect(t).toContain('mejoró de 4 a 6');
  });
  it('recomienda por adherencia, marcha y TUG', () => {
    expect(RedactorResumen.recomendaciones(base).length).toBe(3);
  });
  it('sin hallazgos mantiene el plan', () => {
    const ok = { ...base, sesionesRealizadas: 9, velocidadMarchaMs: { inicial: 1, actual: 1 }, tug: [] };
    expect(RedactorResumen.recomendaciones(ok)).toEqual(['Sin observaciones: continuar con el plan actual.']);
  });
});
