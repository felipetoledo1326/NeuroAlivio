import { CalculoSppb } from './calculo-sppb';

describe('CalculoSppb', () => {
  it('suma los 5 componentes', () => {
    expect(
      CalculoSppb.total({
        equilibrioPiesJuntos: 1,
        equilibrioSemitandem: 1,
        equilibrioTandem: 2,
        marcha4m: 4,
        levantarseSilla: 4,
      }),
    ).toBe(12);
    expect(
      CalculoSppb.total({
        equilibrioPiesJuntos: 0,
        equilibrioSemitandem: 0,
        equilibrioTandem: 0,
        marcha4m: 0,
        levantarseSilla: 0,
      }),
    ).toBe(0);
    expect(
      CalculoSppb.total({
        equilibrioPiesJuntos: 1,
        equilibrioSemitandem: 0,
        equilibrioTandem: 1,
        marcha4m: 3,
        levantarseSilla: 2,
      }),
    ).toBe(7);
  });

  it('rechaza componentes fuera de rango', () => {
    const base = {
      equilibrioPiesJuntos: 0,
      equilibrioSemitandem: 0,
      equilibrioTandem: 0,
      marcha4m: 0,
      levantarseSilla: 0,
    };
    expect(() => CalculoSppb.total({ ...base, equilibrioPiesJuntos: 2 })).toThrow();
    expect(() => CalculoSppb.total({ ...base, equilibrioTandem: 3 })).toThrow();
    expect(() => CalculoSppb.total({ ...base, marcha4m: 5 })).toThrow();
    expect(() => CalculoSppb.total({ ...base, levantarseSilla: -1 })).toThrow();
  });

  it('calcula velocidad de marcha 6 m', () => {
    expect(CalculoSppb.velocidadMarcha6m(6)).toBe(1);
    expect(CalculoSppb.velocidadMarcha6m(7.5)).toBeCloseTo(0.8, 5);
    expect(() => CalculoSppb.velocidadMarcha6m(0)).toThrow();
  });
});
