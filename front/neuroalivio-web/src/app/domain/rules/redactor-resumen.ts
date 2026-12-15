import { ReportePaciente } from '../models/reporte';

const pct = (x: number): string => `${Math.round(x * 100)}%`;

/** Genera el texto de «Resumen» y las recomendaciones a partir de los datos del reporte. */
export class RedactorResumen {
  static resumen(r: ReportePaciente): string {
    const partes: string[] = [];
    partes.push(
      `${r.nombre} (${r.edad} años) cursa la semana ${r.semana} de ${r.duracionCiclo} del programa ${r.programa}${r.componenteE ? ' + E' : ''}, con ${r.sesionesRealizadas} de ${r.sesionesProgramadas} sesiones realizadas.`,
    );
    const { inicial, actual } = r.sppb;
    if (inicial !== null && actual !== null) {
      const d = actual - inicial;
      partes.push(
        d > 0
          ? `El SPPB mejoró de ${inicial} a ${actual} puntos.`
          : d < 0
            ? `El SPPB bajó de ${inicial} a ${actual} puntos.`
            : `El SPPB se mantiene en ${actual} puntos.`,
      );
    }
    return partes.join(' ');
  }

  static recomendaciones(r: ReportePaciente): string[] {
    const out: string[] = [];
    if (r.sesionesProgramadas > 0) {
      const adh = r.sesionesRealizadas / r.sesionesProgramadas;
      if (adh < r.metaAdherencia)
        out.push(`La adherencia (${pct(adh)}) está bajo la meta de ${pct(r.metaAdherencia)}: reforzar asistencia o ajustar horarios.`);
    }
    const vm = r.velocidadMarchaMs.actual;
    if (vm !== null && vm < r.umbralVelocidadMarcha)
      out.push(`La velocidad de marcha (${vm.toFixed(2)} m/s) sigue bajo ${r.umbralVelocidadMarcha} m/s: riesgo de caídas.`);
    const tug = r.tug.at(-1)?.segundos;
    if (tug !== undefined && tug > r.umbralTug)
      out.push(`El TUG (${tug} s) supera los ${r.umbralTug} s: mantener el componente de equilibrio.`);
    if (out.length === 0) out.push('Sin observaciones: continuar con el plan actual.');
    return out;
  }
}
