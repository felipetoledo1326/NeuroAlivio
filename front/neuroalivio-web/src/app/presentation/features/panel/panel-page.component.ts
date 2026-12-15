import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PanelStore } from '@application/state';

@Component({
  selector: 'app-panel-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, DatePipe, DecimalPipe],
  template: `
    <div class="pagina">
      <header class="cab">
        <div class="cab-txt">
          <span class="fecha">
            @if (store.panel(); as p) {
              {{ p.fecha | date: "EEEE d 'de' MMMM" }}
            }
          </span>
          <h1>{{ saludo() }}</h1>
        </div>
        <div class="acciones">
          <a class="btn" routerLink="/pacientes/nuevo">Nuevo paciente</a>
          <a class="btn" routerLink="/reportes">Ver reportes</a>
          <a class="btn primario" routerLink="/sesiones">Registrar sesión</a>
        </div>
      </header>

      @if (store.cargando() && !store.panel()) {
        <p>Cargando…</p>
      }
      @if (store.error(); as e) {
        <p class="error" role="alert">{{ e }}</p>
      }

      @if (store.panel(); as p) {
        <section class="resumen" aria-label="Resumen">
          <div class="kpi">
            <span class="kpi-t">Sesiones hoy</span>
            <span class="kpi-n">{{ p.resumen.sesionesHoy }}</span>
            <span class="kpi-s">{{ p.resumen.proximaSesionHora ? 'Próxima a las ' + p.resumen.proximaSesionHora : 'Sin sesiones pendientes' }}</span>
          </div>
          <div class="kpi">
            <span class="kpi-t">Pacientes en programa</span>
            <span class="kpi-n">{{ p.resumen.pacientesEnPrograma }}</span>
            <span class="kpi-s">{{ p.resumen.conRiesgoCaidas }} con riesgo de caídas (E)</span>
          </div>
          <div class="kpi">
            <span class="kpi-t">Adherencia promedio</span>
            <span class="kpi-n verde">{{ p.resumen.adherenciaPromedio4Semanas === null ? '—' : (p.resumen.adherenciaPromedio4Semanas * 100 | number: '1.0-0') + '%' }}</span>
            <span class="kpi-s">Ejercicios logrados · últimas 4 semanas</span>
          </div>
          <div class="kpi">
            <span class="kpi-t">Alertas activas</span>
            <span class="kpi-n naranja">{{ p.alertas.length }}</span>
            <span class="kpi-s">Revisar antes de la sesión</span>
          </div>
        </section>

        <div class="cols">
          <div class="col-izq">
            <section class="card" aria-labelledby="agenda-h">
              <div class="fila-t">
                <h2 id="agenda-h" class="h2">Agenda de hoy</h2>
                <a class="ver" routerLink="/agenda">Ver semana</a>
              </div>
              @if (p.agendaHoy.length === 0) {
                <p class="sec">No hay citas hoy.</p>
              }
              @for (c of p.agendaHoy; track c.citaId) {
                <a class="cita" [routerLink]="c.pacienteId ? ['/sesiones'] : ['/agenda']" [queryParams]="c.pacienteId ? { paciente: c.pacienteId } : null">
                  <span class="hora">{{ c.hora }}</span>
                  <span class="cita-txt">
                    <span class="cita-n">{{ c.pacienteNombre }}</span>
                    <span class="cita-d">{{ c.tipo }} · {{ c.detalle }}</span>
                  </span>
                </a>
              }
            </section>

            <section class="card atencion" aria-labelledby="alertas-h">
              <h2 id="alertas-h" class="h2">Requiere atención</h2>
              @if (p.alertas.length === 0) {
                <p class="sec">Sin alertas activas.</p>
              }
              @for (a of p.alertas; track $index) {
                <div class="alerta">
                  <span class="punto" [class.info]="a.severidad !== 'alta'"></span>
                  <span class="alerta-txt">
                    <a class="alerta-t" [routerLink]="['/pacientes', a.pacienteId]">{{ a.titulo }}</a>
                    <span class="alerta-d">{{ a.detalle }}</span>
                  </span>
                </div>
              }
            </section>
          </div>

          <section class="card tabla-card" aria-labelledby="pac-h">
            <div class="fila-t envolver">
              <h2 id="pac-h" class="h2">Pacientes en programa</h2>
              <span class="sec">Programa Vivifrail · 12 semanas</span>
            </div>
            @if (p.pacientes.length === 0) {
              <p class="sec">Aún no hay pacientes en programa.</p>
            }
            <div class="scroll">
              <table>
                <thead>
                  <tr>
                    <th class="th">Paciente</th>
                    <th class="th">Programa</th>
                    <th class="th">Semana</th>
                    <th class="th">Adherencia</th>
                    <th class="th">SPPB</th>
                    <th class="th">Última sesión</th>
                  </tr>
                </thead>
                <tbody>
                  @for (x of p.pacientes; track x.id) {
                    <tr>
                      <td class="td td-pac">
                        <a class="pac" [routerLink]="['/pacientes', x.id]">
                          <span class="avatar">{{ iniciales(x.nombre) }}</span>
                          <span class="pac-txt">
                            <span class="pac-n">{{ x.nombre }}</span>
                            <span class="pac-d">{{ x.edad }} años{{ x.diagnostico ? ' · ' + x.diagnostico : '' }}</span>
                          </span>
                        </a>
                      </td>
                      <td class="td" data-label="Programa"><span class="prog" [class]="'prog ' + claseProg(x.programa)">{{ x.programa }}</span></td>
                      <td class="td" data-label="Semana">{{ x.semana }} de {{ x.duracionCiclo }}</td>
                      <td class="td" data-label="Adherencia">
                        @if (x.adherencia !== null) {
                          <span class="adh">
                            <span class="adh-n">{{ x.adherencia * 100 | number: '1.0-0' }}%</span>
                            <span class="barra"><span class="barra-i" [style.width.%]="x.adherencia * 100"></span></span>
                          </span>
                        } @else {
                          —
                        }
                      </td>
                      <td class="td" data-label="SPPB">{{ x.sppbInicial ?? '—' }} → {{ x.sppbActual ?? '—' }}</td>
                      <td class="td ult" data-label="Última sesión">{{ x.ultimaSesion ? (x.ultimaSesion | date: 'd MMM') : '—' }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </section>
        </div>
      }
    </div>
  `,
  styles: `
    :host { display: block; box-sizing: border-box; padding: 32px clamp(16px, 3vw, 40px); }
    .pagina { max-width: 1160px; margin: 0 auto; display: flex; flex-direction: column; gap: 24px; }
    .cab { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 16px; }
    .cab-txt { display: flex; flex-direction: column; gap: 4px; }
    .fecha { font-size: 13px; color: #56635f; }
    .fecha::first-letter { text-transform: uppercase; }
    h1 { margin: 0; font-family: var(--na-fuente-titulo); font-size: 28px; font-weight: 700; }
    .acciones { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
    .btn { display: inline-flex; align-items: center; min-height: 44px; padding: 0 16px; border-radius: 10px; border: 1px solid #d3dad7;
      background: #fff; color: #17211f; font-size: 14px; font-weight: 600; text-decoration: none; }
    .btn.primario { background: #0f6b63; border-color: #0f6b63; color: #fff; }
    .error { background: var(--na-error-bg); color: var(--na-error-fg); padding: 8px 12px; border-radius: 10px; }
    .resumen { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; }
    .kpi { background: #fff; border: 1px solid #e1e6e4; border-radius: 14px; padding: 18px 20px; display: flex; flex-direction: column; gap: 6px; }
    .kpi-t { font-size: 13px; color: #56635f; }
    .kpi-n { font-family: var(--na-fuente-titulo); font-size: 30px; font-weight: 700; color: #17211f; }
    .kpi-n.verde { color: #0a4f49; }
    .kpi-n.naranja { color: #9a3412; }
    .kpi-s { font-size: 12px; color: #56635f; }
    .cols { display: flex; flex-wrap: wrap; gap: 24px; align-items: flex-start; }
    .col-izq { flex: 1 1 300px; min-width: 0; display: flex; flex-direction: column; gap: 24px; }
    .card { background: #fff; border: 1px solid #e1e6e4; border-radius: 16px; padding: 20px; display: flex; flex-direction: column; gap: 14px; }
    .card.atencion { border-color: #f2c99a; }
    .tabla-card { flex: 999 1 560px; min-width: 0; }
    .h2 { margin: 0; font-family: var(--na-fuente-titulo); font-size: 17px; }
    .fila-t { display: flex; justify-content: space-between; align-items: center; gap: 10px; }
    .fila-t.envolver { flex-wrap: wrap; }
    .ver { font-size: 13px; font-weight: 600; }
    .sec { font-size: 13px; color: #56635f; margin: 0; }
    .cita { display: flex; gap: 14px; align-items: center; padding: 12px; border-radius: 10px; border: 1px solid #edf1ef; text-decoration: none; color: #17211f; }
    .hora { font-weight: 600; font-size: 14px; width: 48px; flex-shrink: 0; }
    .cita-txt { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
    .cita-n { font-size: 14px; font-weight: 600; }
    .cita-d { font-size: 12px; color: #56635f; }
    .alerta { display: flex; gap: 10px; align-items: flex-start; }
    .punto { width: 8px; height: 8px; border-radius: 50%; background: #c2410c; margin-top: 6px; flex-shrink: 0; }
    .punto.info { background: #0f6b63; }
    .alerta-txt { display: flex; flex-direction: column; gap: 2px; }
    .alerta-t { font-size: 14px; font-weight: 600; color: #17211f; text-decoration: none; }
    .alerta-d { font-size: 13px; color: #56635f; line-height: 1.4; }
    .scroll { overflow-x: auto; }
    table { width: 100%; min-width: 680px; border-collapse: collapse; font-size: 14px; }
    .th { padding: 10px 8px; font-weight: 600; border-bottom: 1px solid #e1e6e4; text-align: left; color: #56635f; font-size: 12px; text-transform: uppercase; letter-spacing: .04em; }
    .td { padding: 12px 8px; border-bottom: 1px solid #edf1ef; }
    .ult { color: #2e3a37; }
    .pac { display: flex; align-items: center; gap: 10px; text-decoration: none; color: #17211f; }
    .avatar { width: 34px; height: 34px; border-radius: 50%; background: #e3f1ef; color: #0a4f49; display: inline-flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 600; flex-shrink: 0; }
    .pac-txt { display: flex; flex-direction: column; }
    .pac-n { font-weight: 600; }
    .pac-d { font-size: 12px; color: #56635f; }
    .prog { display: inline-block; padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 700; background: #e8ecea; color: #2e3a37; }
    .prog.a { background: #fbe3ec; color: #8c1f47; }
    .prog.b { background: #fdf3c4; color: #6b5300; }
    .prog.c { background: #eef4cf; color: #4a5410; }
    .prog.d { background: #ddf1fa; color: #0b5672; }
    .adh { display: flex; flex-direction: column; gap: 6px; width: 110px; }
    .adh-n { font-size: 13px; font-weight: 600; }
    .barra { height: 6px; border-radius: 3px; background: #e8ecea; display: block; }
    .barra-i { display: block; height: 6px; border-radius: 3px; background: #0f6b63; }

    @media (max-width: 1024px) {
      .col-izq { flex-basis: 260px; }
    }
    @media (max-width: 768px) {
      /* evita que el ancho mínimo de la tabla ensanche el contenedor */
      :host { contain: inline-size; padding: 20px 16px; }
      .pagina { gap: 18px; }
      .col-izq, .tabla-card { flex: 1 1 100%; }
      .cols { gap: 18px; }
    }
    @media (max-width: 640px) {
      h1 { font-size: 24px; }
      .acciones { width: 100%; }
      .acciones .btn { flex: 1 1 calc(50% - 5px); justify-content: center; }
      .acciones .btn.primario { flex-basis: 100%; order: -1; }
      .resumen { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
      .kpi { padding: 14px 16px; }
      .kpi-n { font-size: 26px; }
      .card { padding: 16px; }
      .cita { padding: 10px; }
      /* tabla de pacientes como tarjetas apiladas */
      table { min-width: 0; }
      thead { display: none; }
      table, tbody, tr, td { display: block; }
      tr { border: 1px solid #edf1ef; border-radius: 12px; padding: 12px; margin-bottom: 10px; }
      .td { border-bottom: 0; padding: 6px 0; }
      .td[data-label] { display: flex; justify-content: space-between; align-items: center; gap: 12px; border-top: 1px solid #f3f6f4; }
      .td[data-label]::before { content: attr(data-label); font-size: 12px; font-weight: 600; color: #56635f; text-transform: uppercase; letter-spacing: .04em; }
      .td-pac { padding-bottom: 10px; }
      .adh { width: 140px; }
    }
  `,
})
export class PanelPageComponent implements OnInit {
  protected readonly store = inject(PanelStore);

  ngOnInit(): void {
    void this.store.cargar();
  }

  protected saludo(): string {
    const h = new Date().getHours();
    return h < 12 ? 'Buenos días' : h < 20 ? 'Buenas tardes' : 'Buenas noches';
  }

  protected iniciales(nombre: string): string {
    const p = nombre.split(/\s+/).filter(Boolean);
    return ((p[0]?.[0] ?? '') + (p[1]?.[0] ?? '')).toUpperCase();
  }

  protected claseProg(programa: string): string {
    return (programa.trim()[0] ?? '').toLowerCase();
  }
}
