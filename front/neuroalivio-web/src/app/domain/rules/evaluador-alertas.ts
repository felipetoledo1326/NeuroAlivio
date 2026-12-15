import { UmbralAlerta } from '../models/umbral-alerta';

export const CLAVES_UMBRAL = {
  paSistolicaSuspension: 'PA_SISTOLICA_SUSPENSION',
  paDiastolicaSuspension: 'PA_DIASTOLICA_SUSPENSION',
  evaMax: 'EVA_MAX',
  tugSegundos: 'TUG_SEGUNDOS',
  velocidadMarcha: 'VM_MS',
  metaAdherencia: 'META_ADHERENCIA_PCT',
  caidas: 'CAIDAS_MIN',
  inasistenciasSeguidas: 'INASISTENCIAS_SEGUIDAS',
} as const;

export const UMBRALES_POR_DEFECTO: UmbralAlerta[] = [
  {
    clave: CLAVES_UMBRAL.paSistolicaSuspension,
    valor: 180,
    descripcion: 'PA sistólica de suspensión',
  },
  {
    clave: CLAVES_UMBRAL.paDiastolicaSuspension,
    valor: 100,
    descripcion: 'PA diastólica de suspensión',
  },
  { clave: CLAVES_UMBRAL.evaMax, valor: 3, descripcion: 'EVA máxima' },
  { clave: CLAVES_UMBRAL.tugSegundos, valor: 20, descripcion: 'TUG (s)' },
  { clave: CLAVES_UMBRAL.velocidadMarcha, valor: 0.8, descripcion: 'Velocidad de marcha (m/s)' },
  { clave: CLAVES_UMBRAL.metaAdherencia, valor: 80, descripcion: 'Meta de adherencia (%)' },
  { clave: CLAVES_UMBRAL.caidas, valor: 2, descripcion: 'Caídas (>=)' },
  { clave: CLAVES_UMBRAL.inasistenciasSeguidas, valor: 2, descripcion: 'Inasistencias seguidas' },
];

export interface DatosAlerta {
  paSistolica?: number;
  paDiastolica?: number;
  eva?: number;
  tugSegundos?: number;
  velocidadMarchaMs?: number;
  adherenciaPct?: number;
  caidas?: number;
  inasistenciasSeguidas?: number;
}

export class EvaluadorAlertas {
  private readonly mapa: Map<string, number>;

  constructor(umbrales: UmbralAlerta[] = UMBRALES_POR_DEFECTO) {
    this.mapa = new Map(umbrales.map((u) => [u.clave, u.valor]));
  }

  private u(clave: string): number {
    const v = this.mapa.get(clave);
    if (v === undefined) throw new Error(`Umbral no definido: ${clave}`);
    return v;
  }

  evaluar(d: DatosAlerta): string[] {
    const a: string[] = [];
    if (
      (d.paSistolica !== undefined &&
        d.paSistolica >= this.u(CLAVES_UMBRAL.paSistolicaSuspension)) ||
      (d.paDiastolica !== undefined &&
        d.paDiastolica >= this.u(CLAVES_UMBRAL.paDiastolicaSuspension))
    )
      a.push('Presión arterial sobre el umbral de suspensión');
    if (d.eva !== undefined && d.eva > this.u(CLAVES_UMBRAL.evaMax)) a.push('EVA sobre el máximo');
    if (d.tugSegundos !== undefined && d.tugSegundos > this.u(CLAVES_UMBRAL.tugSegundos))
      a.push('TUG sobre el umbral');
    if (
      d.velocidadMarchaMs !== undefined &&
      d.velocidadMarchaMs < this.u(CLAVES_UMBRAL.velocidadMarcha)
    )
      a.push('Velocidad de marcha bajo el umbral');
    if (d.adherenciaPct !== undefined && d.adherenciaPct < this.u(CLAVES_UMBRAL.metaAdherencia))
      a.push('Adherencia bajo la meta');
    if (d.caidas !== undefined && d.caidas >= this.u(CLAVES_UMBRAL.caidas))
      a.push('Caídas sobre el umbral');
    if (
      d.inasistenciasSeguidas !== undefined &&
      d.inasistenciasSeguidas >= this.u(CLAVES_UMBRAL.inasistenciasSeguidas)
    )
      a.push('Inasistencias seguidas sobre el umbral');
    return a;
  }
}
