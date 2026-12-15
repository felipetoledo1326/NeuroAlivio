import { Injectable } from '@angular/core';
import { CalculoLogroSesion, EstadoSesion, Sesion } from '@domain/index';

export interface ReporteAvance {
  sesionesCompletadas: number;
  sesionesPlanificadas: number;
  adherenciaPct: number;
  logroPromedioPct: number;
}

@Injectable({ providedIn: 'root' })
export class GenerarReporteAvance {
  ejecutar(sesiones: Sesion[], sesionesPlanificadas: number): ReporteAvance {
    const completadas = sesiones.filter((s) => s.estado === EstadoSesion.Completada);
    const logros = completadas.map((s) =>
      CalculoLogroSesion.porcentaje(s.ejercicios.map((e) => e.logrado)),
    );
    const prom = logros.length ? logros.reduce((a, b) => a + b, 0) / logros.length : 0;
    return {
      sesionesCompletadas: completadas.length,
      sesionesPlanificadas,
      adherenciaPct: sesionesPlanificadas ? (completadas.length / sesionesPlanificadas) * 100 : 0,
      logroPromedioPct: prom * 100,
    };
  }
}
