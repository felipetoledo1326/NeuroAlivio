import { ChangeDetectionStrategy, Component, OnInit, computed, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { ReportesStore } from '@application/state';
import { PeriodoReporte } from '@domain/index';
import { ButtonComponent } from '../../shared/button.component';
import { CardComponent } from '../../shared/card.component';

const ANCHO = 320;
const ALTO = 120;

@Component({
  selector: 'app-reportes-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecimalPipe, ButtonComponent, CardComponent],
  template: `
    <section class="na-pagina">
      <h1>Reportes</h1>
      @if (store.cargando()) { <p>Cargando…</p> }
      @if (store.error(); as e) { <p class="error" role="alert">{{ e }}</p> }

      @if (store.reporte(); as r) {
        <div class="nav">
          <app-button variante="secundario" (click)="store.cerrarPaciente()">← Todos los pacientes</app-button>
          <app-button [variante]="store.periodo() === 'mes' ? 'primario' : 'secundario'" (click)="cambiarPeriodo('mes')">Último mes</app-button>
          <app-button [variante]="store.periodo() === 'todo' ? 'primario' : 'secundario'" (click)="cambiarPeriodo('todo')">Todo el ciclo</app-button>
        </div>
        <h2>{{ r.nombre }}</h2>
        @if (store.resumen(); as s) {
          <app-card titulo="Resumen">
            <p>{{ s.texto }}</p>
            <ul>
              @for (x of s.recomendaciones; track $index) { <li>{{ x }}</li> }
            </ul>
          </app-card>
        }
        <div class="dos">
          <app-card titulo="Indicadores (inicial → actual)">
            <table>
              <tbody>
                <tr><td>SPPB</td><td>{{ r.sppb.inicial ?? '—' }} → {{ r.sppb.actual ?? '—' }}</td></tr>
                <tr><td>Velocidad de marcha (m/s)</td><td>{{ r.velocidadMarchaMs.inicial ?? null | number: '1.2-2' }} → {{ r.velocidadMarchaMs.actual ?? null | number: '1.2-2' }}</td></tr>
                <tr><td>Sit-to-stand 30 s</td><td>{{ r.sitToStand.inicial ?? '—' }} → {{ r.sitToStand.actual ?? '—' }}</td></tr>
                <tr><td>Sesiones</td><td>{{ r.sesionesRealizadas }} / {{ r.sesionesProgramadas }}</td></tr>
              </tbody>
            </table>
          </app-card>
          <app-card titulo="Logro por bloque">
            @for (b of r.logroPorBloque; track b.bloque) {
              <div class="barra"><span>{{ b.bloque }}</span>
                <div class="pista"><div class="relleno" [style.width.%]="b.logro * 100"></div></div>
                <span>{{ b.logro * 100 | number: '1.0-0' }}%</span></div>
            }
            @if (r.logroPorBloque.length === 0) { <p class="sec">Sin sesiones en el período.</p> }
          </app-card>
        </div>
        <div class="dos">
          <app-card titulo="Adherencia semanal">
            @if (r.adherenciaSemanal.length) {
              <svg [attr.viewBox]="'0 0 ' + ancho + ' ' + alto" role="img" aria-label="Logro por semana">
                <line [attr.x1]="0" [attr.x2]="ancho" [attr.y1]="alto - r.metaAdherencia * alto" [attr.y2]="alto - r.metaAdherencia * alto" class="meta" />
                @for (p of barras(); track p.semana) {
                  <rect [attr.x]="p.x" [attr.y]="p.y" [attr.width]="p.w" [attr.height]="p.h" class="bar" />
                }
              </svg>
              <p class="sec">Línea punteada: meta {{ r.metaAdherencia * 100 | number: '1.0-0' }}%</p>
            } @else { <p class="sec">Sin datos.</p> }
          </app-card>
          <app-card titulo="EVA por sesión">
            @if (r.evaPorSesion.length) {
              <svg [attr.viewBox]="'0 0 ' + ancho + ' ' + alto" role="img" aria-label="EVA por sesión">
                <polyline [attr.points]="lineaEva()" class="linea" />
              </svg>
            } @else { <p class="sec">Sin datos.</p> }
          </app-card>
        </div>
      } @else {
        <app-card titulo="Pacientes en programa">
          @if (store.cohorte().length === 0 && !store.cargando()) { <p class="sec">Sin pacientes en programa.</p> }
          <table>
            <thead><tr><th>Paciente</th><th>Prog.</th><th>Sem.</th><th>Sesiones</th><th>Adherencia</th><th>SPPB</th><th>TUG</th><th></th></tr></thead>
            <tbody>
              @for (f of store.cohorte(); track f.pacienteId) {
                <tr>
                  <td>{{ f.nombre }}</td><td>{{ f.programa }}</td><td>{{ f.semana }}</td>
                  <td>{{ f.sesionesRealizadas }}/{{ f.sesionesProgramadas }}</td>
                  <td>{{ f.adherencia === null ? '—' : (f.adherencia * 100 | number: '1.0-0') + '%' }}</td>
                  <td>{{ f.sppbInicial ?? '—' }} → {{ f.sppbActual ?? '—' }}</td>
                  <td>{{ f.tugInicial ?? '—' }} → {{ f.tugActual ?? '—' }}</td>
                  <td><app-button variante="secundario" (click)="store.abrirPaciente(f.pacienteId)">Ver reporte</app-button></td>
                </tr>
              }
            </tbody>
          </table>
        </app-card>
      }
    </section>
  `,
  styles: `
    .nav { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 12px; }
    .dos { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 16px; margin: 16px 0; }
    .sec { color: var(--na-texto-sec); font-size: 0.9rem; }
    .error { background: var(--na-error-bg); color: var(--na-error-fg); padding: 8px 12px; border-radius: var(--na-radio); }
    table { width: 100%; border-collapse: collapse; }
    th, td { text-align: left; padding: 8px; border-bottom: 1px solid var(--na-borde); }
    th { color: var(--na-texto-sec); font-weight: 500; font-size: 0.85rem; }
    .barra { display: grid; grid-template-columns: 110px 1fr 48px; gap: 8px; align-items: center; }
    .pista { background: var(--na-verde-claro); border-radius: 6px; height: 12px; }
    .relleno { background: var(--na-verde); height: 100%; border-radius: 6px; }
    svg { width: 100%; height: auto; }
    .bar { fill: var(--na-verde); }
    .meta { stroke: var(--na-alerta-fg); stroke-dasharray: 4 3; }
    .linea { fill: none; stroke: var(--na-verde); stroke-width: 2; }
  `,
})
export class ReportesPageComponent implements OnInit {
  protected readonly store = inject(ReportesStore);
  protected readonly ancho = ANCHO;
  protected readonly alto = ALTO;
  private lastId = '';

  protected readonly barras = computed(() => {
    const pts = this.store.reporte()?.adherenciaSemanal ?? [];
    const w = ANCHO / Math.max(pts.length, 1);
    return pts.map((p, i) => {
      const h = Math.min(p.logro, 1) * ALTO;
      return { semana: p.semana, x: i * w + w * 0.15, y: ALTO - h, w: w * 0.7, h };
    });
  });
  protected readonly lineaEva = computed(() => {
    const pts = this.store.reporte()?.evaPorSesion ?? [];
    const dx = pts.length > 1 ? ANCHO / (pts.length - 1) : 0;
    return pts.map((p, i) => `${i * dx},${ALTO - (p.eva / 10) * ALTO}`).join(' ');
  });

  ngOnInit(): void {
    void this.store.cargarCohorte();
  }

  protected cambiarPeriodo(p: PeriodoReporte): void {
    const id = this.store.reporte()?.pacienteId ?? this.lastId;
    if (id) {
      this.lastId = id;
      void this.store.abrirPaciente(id, p);
    }
  }
}
