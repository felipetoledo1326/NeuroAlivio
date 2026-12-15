export type TramoCaminata = 'MenosDe10' | 'De10a30' | 'De30a45' | 'MasDe45';
export type BloqueAdicional = 'Ninguno' | 'Isometricos' | 'Otro';

export interface NuevoPaciente {
  nombreCompleto: string;
  rut: string;
  fechaNacimiento: string; // yyyy-MM-dd
  sexo: string;
  telefono: string;
  prevision: string | null;
  cuidadorNombre: string | null;
  cuidadorTelefono: string | null;
  medicoTratante: string | null;
  antecedentes: {
    diagnosticosComorbilidades: string;
    farmacos: string | null;
    usaHipotensores: boolean;
    usaPsicofarmacos: boolean;
    usaHipoglucemiantes: boolean;
    ayudaTecnica: string;
    caidasUltimoAnio: number;
    caminaSinAyuda: TramoCaminata;
  };
  evaluacionMedica: {
    dolorToracico: boolean;
    sincope: boolean;
    perdidaPeso: boolean;
    enfermedadOsteoarticular: boolean;
    htaNoControlada: boolean;
    fracturaReciente: boolean;
    observaciones: string | null;
  };
  evaluacionFuncional: {
    equilibrioPiesJuntos: number;
    equilibrioSemitandem: number;
    equilibrioTandem: number;
    marcha4m: number;
    levantarseSilla: number;
    marchaSegundos6m: number | null;
    tugSegundos: number | null;
    sitToStand30s: number | null;
    evaBasal: number | null;
    evaZona: string | null;
    demencia: boolean;
  };
  plan: {
    fechaInicio: string;
    sesionesPorSemana: number;
    bloqueAdicional: BloqueAdicional;
    bloqueAdicionalDescripcion: string | null;
    objetivos: string[];
  };
  consentimiento: boolean;
}

/** Autorización médica de un paciente en espera: quién autoriza y el plan que se inicia. */
export interface AutorizacionMedica {
  medicoAutoriza: string;
  observaciones: string | null;
  plan: NuevoPaciente['plan'];
}

export interface IngresoResultado {
  pacienteId: string;
  planId: string | null;
  estado: string;
  sppbTotal: number;
  programa: string;
  componenteE: boolean;
  motivo: string | null;
}

/** Errores de validación por campo devueltos por el back (o detectados antes de enviar). */
export class ErrorValidacion extends Error {
  constructor(readonly errores: Record<string, string[]>) {
    super('Errores de validación.');
  }

  mensajes(): string[] {
    return Object.values(this.errores).flat();
  }
}
