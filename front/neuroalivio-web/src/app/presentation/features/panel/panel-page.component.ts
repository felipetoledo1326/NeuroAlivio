import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PanelStore } from '@application/state';
import { CardComponent } from '../../shared/card.component';
import { ChipComponent } from '../../shared/chip.component';

@Component({
  selector: 'app-panel-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, CardComponent, ChipComponent, DatePipe, DecimalPipe],
  template: `
    <section class="na-pagina">
      <header class="cab">
        <div>
          <h1>Panel</h1>
          @if (store.panel(); as p) {
            <p class="sec">{{ p.fecha | date: 'fullDate' }}</p>
          }
        </div>
        <a class="boton" routerLink="/pacientes/nuevo">Nuevo paciente</a>
      </header>

      @if (store.cargando() && !store.panel()) {
        <p>Cargando…</p>
      }
      @if (store.error(); as e) {
        <p class="error" role="alert">{{ e }}</p>
      }

      @if (store.panel(); as p) {
        <div class="resumen">
          <app-card>
            <div class="num">{{ p.resumen.sesionesHoy }}</div>
            <div class="sec">Sesiones hoy</div>
            @if (p.resumen.proximaSesionHora) {
              <div class="sec">Próxima {{ p.resumen.proximaSesionHora }}</div>
            }
          </app-card>
          <app-card>
            <div class="num">{{ p.resumen.pacientesEnPrograma }}</div>
            <div class="sec">Pacientes en programa</div>
          </app-card>
          <app-card>
            <div class="num">{{ p.resumen.conRiesgoCaidas }}</div>
            <div class="sec">Con riesgo de caídas</div>
          </app-card>
          <app-card>
            <div class="num">
              {{ p.resumen.adherenciaPromedio4Semanas === null ? '—' : (p.resumen.adherenciaPromedio4Semanas * 100 | number: '1.0-0') + '%' }}
            </div>
            <div class="sec">Adherencia 4 semanas</div>
          </app-card>
        </div>

        <div class="dos">
          <app-card titulo="Agenda de hoy">
            @if (p.agendaHoy.length === 0) {
              <p class="sec">No hay citas hoy.</p>
            }
            <ul class="lista">
              @for (c of p.agendaHoy; track c.citaId) {
                <li>
                  <strong>{{ c.hora }}</strong>
                  @if (c.pacienteId) {
                    <a [routerLink]="['/pacientes', c.pacienteId]">{{ c.pacienteNombre }}</a>
                  } @else {
                    {{ c.pacienteNombre }}
                  }
                  <span class="sec">{{ c.tipo }} · {{ c.detalle }}</span>
                </li>
              }
            </ul>
          </app-card>

          <app-card titulo="Alertas">
            @if (p.alertas.length === 0) {
              <p class="sec">Sin alertas activas.</p>
            }
            <ul class="lista">
              @for (a of p.alertas; track $index) {
                <li>
                  <app-chip [tono]="a.severidad === 'alta' ? 'alerta' : 'neutro'">{{ a.titulo }}</app-chip>
                  <a [routerLink]="['/pacientes', a.pacienteId]">{{ a.detalle }}</a>
                </li>
              }
            </ul>
          </app-card>
        </div>

        <app-card titulo="Pacientes en programa">
          @if (p.pacientes.length === 0) {
            <p class="sec">Aún no hay pacientes en programa.</p>
          }
          <table>
            <thead>
              <tr>
                <th>Paciente</th><th>Programa</th><th>Semana</th><th>Adherencia</th><th>SPPB</th><th>Última sesión</th>
              </tr>
            </thead>
            <tbody>
              @for (x of p.pacientes; track x.id) {
                <tr>
                  <td>
                    <a [routerLink]="['/pacientes', x.id]">{{ x.nombre }}</a>
                    <div class="sec">{{ x.edad }} años{{ x.diagnostico ? ' · ' + x.diagnostico : '' }}</div>
                  </td>
                  <td>{{ x.programa }}</td>
                  <td>{{ x.semana }} / {{ x.duracionCiclo }}</td>
                  <td>{{ x.adherencia === null ? '—' : (x.adherencia * 100 | number: '1.0-0') + '%' }}</td>
                  <td>{{ x.sppbInicial ?? '—' }} → {{ x.sppbActual ?? '—' }}</td>
                  <td>{{ x.ultimaSesion ? (x.ultimaSesion | date: 'dd-MM-yyyy') : '—' }}</td>
                </tr>
              }
            </tbody>
          </table>
        </app-card>
      }
    </section>
  `,
  styles: `
    .cab { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; }
    .boton { display: inline-flex; align-items: center; min-height: var(--na-control-alto); padding: 0 20px;
      border-radius: var(--na-radio); background: var(--na-verde); color: #fff; font-weight: 600; text-decoration: none; }
    .sec { color: var(--na-texto-sec); font-size: 0.9rem; }
    .error { background: var(--na-error-bg); color: var(--na-error-fg); padding: 8px 12px; border-radius: var(--na-radio); }
    .resumen { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 16px; margin-bottom: 16px; }
    .num { font-family: var(--na-fuente-titulo); font-size: 2rem; font-weight: 700; color: var(--na-verde); }
    .dos { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 16px; margin-bottom: 16px; }
    .lista { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; }
    .lista li { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
    table { width: 100%; border-collapse: collapse; }
    th, td { text-align: left; padding: 10px 8px; border-bottom: 1px solid var(--na-borde); vertical-align: top; }
    th { color: var(--na-texto-sec); font-weight: 500; font-size: 0.85rem; }
    a { color: var(--na-verde); }
    .boton:hover { background: var(--na-verde-oscuro); }
  `,
})
export class PanelPageComponent implements OnInit {
  protected readonly store = inject(PanelStore);

  ngOnInit(): void {
    void this.store.cargar();
  }
}
