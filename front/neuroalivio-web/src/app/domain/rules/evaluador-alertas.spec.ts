import { EvaluadorAlertas } from './evaluador-alertas';

describe('EvaluadorAlertas', () => {
  const ev = new EvaluadorAlertas();
  it('sin alertas con valores normales', () => {
    expect(ev.evaluar({ paSistolica: 120, paDiastolica: 80, eva: 2, tugSegundos: 12 })).toEqual([]);
  });
  it('alerta de presión solo sobre 180/100 (estricto)', () => {
    expect(ev.evaluar({ paSistolica: 180, paDiastolica: 100 }).length).toBe(0);
    expect(ev.evaluar({ paSistolica: 181, paDiastolica: 70 }).length).toBe(1);
    expect(ev.evaluar({ paSistolica: 120, paDiastolica: 101 }).length).toBe(1);
  });
  it('alerta de EVA, TUG, VM, adherencia, caídas, inasistencias', () => {
    expect(
      ev.evaluar({
        eva: 4,
        tugSegundos: 21,
        velocidadMarchaMs: 0.7,
        adherenciaPct: 70,
        caidas: 2,
        inasistenciasSeguidas: 2,
      }).length,
    ).toBe(6);
  });
});
