import { Rut } from './rut';

describe('Rut', () => {
  it('valida dígito verificador', () => {
    expect(Rut.esValido('12.345.678-5')).toBeTrue();
    expect(Rut.esValido('11.111.111-1')).toBeTrue();
    expect(Rut.esValido('12.345.678-9')).toBeFalse();
  });
  it('acepta K y sin puntos', () => {
    expect(Rut.calcularDv(7000013)).toBe('K');
    expect(Rut.esValido('7000013-k')).toBeTrue();
  });
  it('rechaza formato inválido', () => {
    expect(Rut.esValido('abc')).toBeFalse();
    expect(Rut.esValido('')).toBeFalse();
  });
  it('formatea', () => {
    expect(Rut.crear('123456785')?.toString()).toBe('12.345.678-5');
  });
});
