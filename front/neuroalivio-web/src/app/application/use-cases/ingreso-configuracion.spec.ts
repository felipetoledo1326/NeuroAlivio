import { TestBed } from '@angular/core/testing';
import {
  Configuracion,
  ConfiguracionRepository,
  ErrorValidacion,
  IngresoResultado,
  NuevoPaciente,
  PacienteRepository,
} from '@domain/index';
import { GestionarConfiguracion } from './configuracion.use-case';
import { RegistrarIngreso } from './registrar-ingreso.use-case';

const nuevo = (over: Partial<NuevoPaciente> = {}, func: Partial<NuevoPaciente['evaluacionFuncional']> = {}): NuevoPaciente => ({
  nombreCompleto: 'Ana Pérez', rut: '5.000.001-K', fechaNacimiento: '1945-01-01', sexo: 'Femenino', telefono: '+56911111111',
  prevision: null, cuidadorNombre: null, cuidadorTelefono: null, medicoTratante: null,
  antecedentes: { diagnosticosComorbilidades: 'HTA', farmacos: null, usaHipotensores: false, usaPsicofarmacos: false,
    usaHipoglucemiantes: false, ayudaTecnica: 'Ninguna', caidasUltimoAnio: 0, caminaSinAyuda: 'De10a30' },
  evaluacionMedica: { dolorToracico: false, sincope: false, perdidaPeso: false, enfermedadOsteoarticular: false,
    htaNoControlada: false, fracturaReciente: false, observaciones: null },
  evaluacionFuncional: { equilibrioPiesJuntos: 1, equilibrioSemitandem: 1, equilibrioTandem: 0, marcha4m: 2, levantarseSilla: 1,
    marchaSegundos6m: 9, tugSegundos: 15, sitToStand30s: 8, evaBasal: 2, evaZona: null, demencia: false, ...func },
  plan: { fechaInicio: '2026-01-05', sesionesPorSemana: 2, bloqueAdicional: 'Ninguno', bloqueAdicionalDescripcion: null, objetivos: [] },
  consentimiento: true,
  ...over,
});

describe('RegistrarIngreso', () => {
  const resultado: IngresoResultado = { pacienteId: 'p', planId: 'pl', estado: 'EnTratamiento', sppbTotal: 5, programa: 'B', componenteE: true, motivo: null };
  let llamadas: NuevoPaciente[];
  let caso: RegistrarIngreso;

  beforeEach(() => {
    llamadas = [];
    TestBed.configureTestingModule({
      providers: [{ provide: PacienteRepository, useValue: { registrarIngreso: async (n: NuevoPaciente) => (llamadas.push(n), resultado) } }],
    });
    caso = TestBed.inject(RegistrarIngreso);
  });

  it('registra un ingreso válido', async () => {
    expect(await caso.ejecutar(nuevo())).toEqual(resultado);
    expect(llamadas.length).toBe(1);
  });
  it('rechaza RUT con dígito verificador inválido', async () => {
    await expectAsync(caso.ejecutar(nuevo({ rut: '7.775.559-K' }))).toBeRejectedWithError(ErrorValidacion);
    expect(llamadas.length).toBe(0);
  });
  it('exige fecha de nacimiento válida y datos obligatorios', async () => {
    await expectAsync(caso.ejecutar(nuevo({ fechaNacimiento: '' }))).toBeRejectedWithError(ErrorValidacion);
    await expectAsync(caso.ejecutar(nuevo({ nombreCompleto: ' ' }))).toBeRejectedWithError(ErrorValidacion);
    expect(llamadas.length).toBe(0);
  });
  it('exige consentimiento', async () => {
    await expectAsync(caso.ejecutar(nuevo({ consentimiento: false }))).toBeRejectedWithError(ErrorValidacion);
  });
  it('semi-tándem sin pies juntos es inválido (protocolo SPPB)', async () => {
    await expectAsync(caso.ejecutar(nuevo({}, { equilibrioPiesJuntos: 0, equilibrioSemitandem: 1 }))).toBeRejectedWithError(ErrorValidacion);
  });
  it('tándem sin semi-tándem es inválido (protocolo SPPB)', async () => {
    await expectAsync(caso.ejecutar(nuevo({}, { equilibrioSemitandem: 0, equilibrioTandem: 1 }))).toBeRejectedWithError(ErrorValidacion);
  });
});

describe('GestionarConfiguracion', () => {
  it('exige conservar las fichas al menos 15 años', () => {
    TestBed.configureTestingModule({ providers: [{ provide: ConfiguracionRepository, useValue: {} }] });
    const c = { conservacionFichasAnios: 14 } as Configuracion;
    expect(() => TestBed.inject(GestionarConfiguracion).guardar(c)).toThrowError(ErrorValidacion);
  });
});
