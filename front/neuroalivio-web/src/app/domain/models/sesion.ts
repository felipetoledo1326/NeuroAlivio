import { BanderaRoja, Dosificacion, EstadoSesion } from '../enums';
import { RegistroEjercicio } from './registro-ejercicio';

/** Los signos pueden quedar sin medir (null). */
export interface SignosVitales {
  paSistolica: number | null;
  paDiastolica: number | null;
  fc: number | null;
  spo2: number | null;
  borg: number | null;
}

export interface Sesion {
  id: string;
  pacienteId: string;
  planId: string;
  semana: number;
  numeroSesion: number;
  fecha: Date;
  dosificacion: Dosificacion;
  signosPre: SignosVitales;
  signosPost: SignosVitales | null;
  evaBasal: number | null;
  evaPost: number | null;
  banderasRojas: BanderaRoja[];
  estado: EstadoSesion;
  observaciones: string | null;
  indicacionesDomicilio: string | null;
  ejercicios: RegistroEjercicio[];
  /** Pide al back avanzar el plan a la semana siguiente (solo aplica si la sesión se completa). */
  avanzaSemana?: boolean;
}

export interface EjercicioPlan {
  id: string;
  nombre: string;
  paginaReferencia: number | null;
  ejecucion: string | null;
  dosisMantener: string | null;
  dosisAvanzar: string | null;
}

export interface BloquePlan {
  bloque: string;
  titulo: string;
  nota: string;
  ejercicios: EjercicioPlan[];
}

export interface SemanaAnterior {
  semana: number;
  logro: number;
  evaBasal: number | null;
  evaPost: number | null;
  observaciones: string | null;
}

export interface SesionPreparacion {
  pacienteId: string;
  pacienteNombre: string;
  edad: number;
  diagnosticos: string | null;
  ayudaTecnica: string;
  planId: string;
  programa: string;
  componenteE: boolean;
  semana: number;
  numeroSesion: number;
  dosificacionSugerida: string;
  motivoSugerencia: string;
  semanaAnterior: SemanaAnterior | null;
  alertas: string[];
  bloques: BloquePlan[];
  umbrales: { paSistolica: number; paDiastolica: number; evaMaxima: number };
}
