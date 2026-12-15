import { ProgramaVivifrail } from '../enums';
import { ClasificadorVivifrail, CriteriosRiesgoCaidas } from './clasificador-vivifrail';

const sinRiesgo: CriteriosRiesgoCaidas = {
  caidasUltimoAnio: 0,
  tugSegundos: 10,
  velocidadMarchaMs: 1,
  demencia: false,
};

describe('ClasificadorVivifrail', () => {
  const casos: [number, number, ProgramaVivifrail][] = [
    [0, 0, ProgramaVivifrail.A],
    [3, 0, ProgramaVivifrail.A],
    [4, 0, ProgramaVivifrail.B],
    [6, 60, ProgramaVivifrail.B],
    [7, 10, ProgramaVivifrail.C1],
    [9, 29, ProgramaVivifrail.C1],
    [7, 30, ProgramaVivifrail.C2],
    [9, 45, ProgramaVivifrail.C2],
    [10, 0, ProgramaVivifrail.D],
    [12, 60, ProgramaVivifrail.D],
  ];
  for (const [sppb, min, esperado] of casos) {
    it(`SPPB ${sppb} y ${min} min -> ${esperado}`, () => {
      const r = ClasificadorVivifrail.clasificar(sppb, min, sinRiesgo);
      expect(r.programa).toBe(esperado);
      expect(r.componenteE).toBeFalse();
    });
  }

  it('agrega E por cada criterio de riesgo', () => {
    const e = (c: Partial<CriteriosRiesgoCaidas>) =>
      ClasificadorVivifrail.clasificar(5, 0, { ...sinRiesgo, ...c }).componenteE;
    expect(e({ caidasUltimoAnio: 2 })).toBeTrue();
    expect(e({ caidasUltimoAnio: 1 })).toBeFalse();
    expect(e({ tugSegundos: 20.1 })).toBeTrue();
    expect(e({ tugSegundos: 20 })).toBeFalse();
    expect(e({ velocidadMarchaMs: 0.79 })).toBeTrue();
    expect(e({ velocidadMarchaMs: 0.8 })).toBeFalse();
    expect(e({ demencia: true })).toBeTrue();
  });

  it('rechaza SPPB fuera de rango', () => {
    expect(() => ClasificadorVivifrail.clasificar(13, 0, sinRiesgo)).toThrow();
    expect(() => ClasificadorVivifrail.clasificar(-1, 0, sinRiesgo)).toThrow();
  });
});
