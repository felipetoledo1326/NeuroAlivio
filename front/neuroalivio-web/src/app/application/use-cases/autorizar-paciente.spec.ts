import { TestBed } from '@angular/core/testing';
import { AutorizacionMedica, ErrorValidacion, IngresoResultado, PacienteRepository } from '@domain/index';
import { AutorizarPaciente } from './autorizar-paciente.use-case';

const valida = (): AutorizacionMedica => ({
  medicoAutoriza: 'Dra. Soto',
  observaciones: null,
  plan: { fechaInicio: '2026-12-20', sesionesPorSemana: 2, bloqueAdicional: 'Ninguno', bloqueAdicionalDescripcion: null, objetivos: [] },
});

describe('AutorizarPaciente', () => {
  const resultado: IngresoResultado = {
    pacienteId: 'p1', planId: 'pl1', estado: 'EnTratamiento', sppbTotal: 6, programa: 'B', componenteE: false, motivo: null,
  };
  let enviados: { id: string; a: AutorizacionMedica }[];

  beforeEach(() => {
    enviados = [];
    TestBed.configureTestingModule({
      providers: [
        { provide: PacienteRepository, useValue: { autorizarMedicamente: async (id: string, a: AutorizacionMedica) => (enviados.push({ id, a }), resultado) } },
      ],
    });
  });

  it('envía la autorización válida al repositorio', async () => {
    const r = await TestBed.inject(AutorizarPaciente).ejecutar('p1', valida());
    expect(r.estado).toBe('EnTratamiento');
    expect(enviados.length).toBe(1);
  });

  it('exige médico, fechas y sesiones válidas sin llamar al repositorio', async () => {
    const a = valida();
    a.medicoAutoriza = '  ';
    a.plan.sesionesPorSemana = 9;
    await expectAsync(TestBed.inject(AutorizarPaciente).ejecutar('p1', a)).toBeRejectedWithError(ErrorValidacion);
    expect(enviados.length).toBe(0);
  });

  it('pide descripción cuando el bloque adicional es «Otro»', async () => {
    const a = valida();
    a.plan.bloqueAdicional = 'Otro';
    await expectAsync(TestBed.inject(AutorizarPaciente).ejecutar('p1', a)).toBeRejectedWithError(ErrorValidacion);
  });
});
