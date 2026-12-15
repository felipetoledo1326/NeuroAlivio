export interface HorarioDia {
  dia: string; // DayOfWeek en inglés: Monday…
  apertura: string; // HH:mm
  cierre: string;
}

export interface Configuracion {
  nombre: string;
  profesionalResponsable: string | null;
  registroSuperintendenciaSalud: string | null;
  telefono: string | null;
  direccion: string | null;
  modalidad: string;
  horario: HorarioDia[];
  duracionSesionSupervisadaMin: number;
  duracionReevaluacionMin: number;
  duracionEvaluacionIngresoMin: number;
  tiempoEntrePacientesMin: number;
  sesionesPorSemanaPorDefecto: number;
  duracionCicloSemanas: number;
  reevaluacion: string;
  accionBajaAdherencia: string;
  programasHabilitados: string[];
  componenteEHabilitado: boolean;
  isometricosHabilitados: boolean;
  atencionDomicilio: boolean;
  recordatorioPaciente: boolean;
  copiarRecordatorioCuidador: boolean;
  alertaBanderaRoja: boolean;
  avisoAdherenciaBajaMeta: boolean;
  resumenSemanal: boolean;
  reporteMensualMedico: boolean;
  notificacionesPush: boolean;
  trabajoSinConexion: boolean;
  sincronizarCalendario: boolean;
  calendariosConectados: string[];
  privacidadCalendario: string;
  verificacionDosPasos: boolean;
  cierreInactividadMin: number;
  conservacionFichasAnios: number;
  respaldo: string;
  umbrales: { clave: string; valor: number; descripcion: string }[];
}

/** Mínimo legal de conservación de fichas clínicas. */
export const CONSERVACION_MINIMA_ANIOS = 15;
