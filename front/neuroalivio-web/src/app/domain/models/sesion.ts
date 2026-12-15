import { BanderaRoja, Dosificacion, EstadoSesion } from '../enums';
import { RegistroEjercicio } from './registro-ejercicio';

export interface SignosVitales {
  paSistolica: number;
  paDiastolica: number;
  fc: number;
  spo2: number;
  borg: number;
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
  evaBasal: number;
  evaPost: number | null;
  banderasRojas: BanderaRoja[];
  estado: EstadoSesion;
  observaciones: string;
  indicacionesDomicilio: string;
  ejercicios: RegistroEjercicio[];
}
