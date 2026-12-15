export interface ObjetivoPlan {
  id: string;
  texto: string;
  logrado: boolean;
}

export interface CriterioRiesgo {
  texto: string;
  cumple: boolean;
}

export interface EvaluacionResumen {
  fecha: string;
  tipo: string;
  sppbTotal: number;
  equilibrio: number;
  marcha4m: number;
  levantarseSilla: number;
  velocidadMarchaMs: number | null;
  tugSegundos: number | null;
  sitToStand30s: number | null;
  evaBasal: number | null;
}

export interface SignosVitalesResumen {
  paSistolica: number | null;
  paDiastolica: number | null;
  fc: number | null;
  spo2: number | null;
  borg: number | null;
}

export interface SesionFicha {
  id: string;
  semana: number;
  numeroSesion: number;
  fecha: string;
  estado: string;
  evaBasal: number | null;
  evaPost: number | null;
  porcentajeLogrado: number;
  pre: SignosVitalesResumen;
  post: SignosVitalesResumen;
  logroPorBloque: Record<string, number>;
  banderasRojas: string[];
  observaciones: string | null;
  indicacionesDomicilio: string | null;
}

export interface PacienteFicha {
  id: string;
  nombreCompleto: string;
  iniciales: string;
  rut: string;
  edad: number;
  sexo: string;
  ayudaTecnica: string;
  estado: string;
  telefono: string | null;
  prevision: string | null;
  medicoTratante: string | null;
  cuidadorNombre: string | null;
  cuidadorTelefono: string | null;
  planId: string | null;
  programa: string | null;
  componenteE: boolean;
  semanaActual: number;
  duracionCicloSemanas: number;
  proximaSesion: number;
  semanaReevaluacion: number | null;
  diagnosticos: string | null;
  farmacos: string | null;
  usaHipotensores: boolean;
  usaPsicofarmacos: boolean;
  usaHipoglucemiantes: boolean;
  caidasUltimoAnio: number;
  caminaSinAyuda: string;
  objetivos: ObjetivoPlan[];
  alertas: string[];
  evaluacionInicial: EvaluacionResumen | null;
  evaluacionActual: EvaluacionResumen | null;
  criteriosRiesgo: CriterioRiesgo[];
  sesiones: SesionFicha[];
}
