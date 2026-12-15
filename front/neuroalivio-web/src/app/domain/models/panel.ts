export interface PanelResumen {
  sesionesHoy: number;
  proximaSesionHora: string | null;
  pacientesEnPrograma: number;
  conRiesgoCaidas: number;
  adherenciaPromedio4Semanas: number | null;
  alertasActivas: number;
}

export interface PanelAgendaItem {
  citaId: string;
  pacienteId: string | null;
  hora: string;
  pacienteNombre: string;
  tipo: string;
  detalle: string;
}

export interface PanelAlerta {
  pacienteId: string;
  titulo: string;
  detalle: string;
  severidad: 'alta' | 'info';
}

export interface PanelPaciente {
  id: string;
  nombre: string;
  iniciales: string;
  edad: number;
  diagnostico: string | null;
  programa: string;
  semana: number;
  duracionCiclo: number;
  adherencia: number | null;
  sppbInicial: number | null;
  sppbActual: number | null;
  ultimaSesion: string | null;
}

export interface Panel {
  fecha: string;
  resumen: PanelResumen;
  agendaHoy: PanelAgendaItem[];
  alertas: PanelAlerta[];
  pacientes: PanelPaciente[];
}
