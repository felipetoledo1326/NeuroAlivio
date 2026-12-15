export interface ParInicialActual {
  inicial: number | null;
  actual: number | null;
}

export interface CohorteFila {
  pacienteId: string;
  nombre: string;
  programa: string;
  semana: number;
  sesionesRealizadas: number;
  sesionesProgramadas: number;
  adherencia: number | null;
  sppbInicial: number | null;
  sppbActual: number | null;
  tugInicial: number | null;
  tugActual: number | null;
  estado: string;
}

export interface ReportePaciente {
  pacienteId: string;
  nombre: string;
  edad: number;
  diagnostico: string | null;
  programa: string;
  componenteE: boolean;
  semana: number;
  duracionCiclo: number;
  periodo: string;
  sesionesRealizadas: number;
  sesionesProgramadas: number;
  sppb: ParInicialActual;
  velocidadMarchaMs: ParInicialActual;
  sitToStand: ParInicialActual;
  tug: { fecha: string; tipo: string; segundos: number }[];
  adherenciaSemanal: { semana: number; logro: number }[];
  evaPorSesion: { numeroSesion: number; eva: number }[];
  logroPorBloque: { bloque: string; logro: number }[];
  metaAdherencia: number;
  umbralVelocidadMarcha: number;
  umbralTug: number;
}

export type PeriodoReporte = 'mes' | 'todo';
