import { TestBed } from '@angular/core/testing';
import { AgendaRepository, Cita, ErrorValidacion, EstadoConfirmacion, TipoCita } from '@domain/index';
import { AgendarCita } from './agendar-cita.use-case';

const cita = (minutos: number, over: Partial<Cita> = {}): Cita => {
  const inicio = new Date(2026, 2, 2, 10, 0);
  return {
    id: 'c', pacienteId: 'p', tipo: TipoCita.SesionSupervisada, inicio, fin: new Date(inicio.getTime() + minutos * 60000),
    confirmacion: EstadoConfirmacion.Pendiente, recordatorioWhatsApp: false, avisarCuidador: false,
    repetirSemanalmenteHastaFinCiclo: false, sincronizarCalendario: false, ...over,
  };
};

describe('AgendarCita', () => {
  let creadas: Cita[];
  let caso: AgendarCita;

  beforeEach(() => {
    creadas = [];
    TestBed.configureTestingModule({
      providers: [{ provide: AgendaRepository, useValue: { crear: async (c: Cita) => (creadas.push(c), c) } }],
    });
    caso = TestBed.inject(AgendarCita);
  });

  it('acepta hasta 8 horas', async () => {
    await caso.ejecutar(cita(480));
    expect(creadas.length).toBe(1);
  });
  it('rechaza más de 8 horas', () => {
    expect(() => caso.ejecutar(cita(481))).toThrowError(ErrorValidacion);
    expect(() => caso.ejecutar(cita(6045))).toThrowError(ErrorValidacion);
  });
  it('rechaza fin anterior al inicio y cita sin paciente (salvo bloqueo)', async () => {
    expect(() => caso.ejecutar(cita(-10))).toThrowError(ErrorValidacion);
    expect(() => caso.ejecutar(cita(45, { pacienteId: null }))).toThrowError(ErrorValidacion);
    await caso.ejecutar(cita(45, { pacienteId: null, tipo: TipoCita.Bloqueo }));
    expect(creadas.length).toBe(1);
  });
});
