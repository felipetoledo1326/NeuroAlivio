import { EstadoLogro } from '../enums';
import { CalculoLogroSesion } from './calculo-logro-sesion';

describe('CalculoLogroSesion', () => {
  const { Completo, Parcial, NoRealizado } = EstadoLogro;
  it('todo completo = 100%', () => {
    expect(CalculoLogroSesion.porcentaje([Completo, Completo])).toBe(1);
  });
  it('todo no realizado = 0%', () => {
    expect(CalculoLogroSesion.porcentaje([NoRealizado, NoRealizado])).toBe(0);
  });
  it('parcial vale 0,5', () => {
    expect(CalculoLogroSesion.porcentaje([Parcial])).toBe(0.5);
    expect(CalculoLogroSesion.porcentaje([Completo, Parcial, NoRealizado, Completo])).toBe(0.625);
  });
  it('sin ejercicios = 0', () => {
    expect(CalculoLogroSesion.porcentaje([])).toBe(0);
  });
});
