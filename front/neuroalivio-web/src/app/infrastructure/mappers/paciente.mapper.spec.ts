import { pacienteDesdeDto } from './paciente.mapper';

describe('pacienteDesdeDto', () => {
  it('mapea el DTO al modelo de dominio', () => {
    const p = pacienteDesdeDto({
      id: '1',
      nombreCompleto: 'Ana Pérez',
      rut: '12.345.678-5',
      fechaNacimiento: '1945-03-02',
      sexo: 'Femenino',
      telefono: null,
      prevision: null,
      ayudaTecnica: 'Baston',
      estado: 'EnTratamiento',
    });
    expect(p.rut?.toString()).toBe('12.345.678-5');
    expect(p.telefono).toBe('');
    expect(p.fechaNacimiento instanceof Date).toBeTrue();
  });
});
