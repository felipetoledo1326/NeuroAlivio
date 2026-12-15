import { ChangeDetectionStrategy, Component, OnInit, inject, input } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FichaStore } from '@application/state';
import { ProgramaVivifrail } from '@domain/index';
import { CardComponent } from '../../shared/card.component';
import { ChipComponent } from '../../shared/chip.component';
import { ProgramaBadgeComponent } from '../../shared/programa-badge.component';

@Component({
  selector: 'app-paciente-ficha-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, DatePipe, DecimalPipe, CardComponent, ChipComponent, ProgramaBadgeComponent],
  template: `
    <section class="na-pagina">
      <a routerLink="/pacientes" class="volver">← Pacientes</a>
      @if (store.cargando()) { <p>Cargando…</p> }
      @if (store.error(); as e) { <p class="error" role="alert">{{ e }}</p> }

      @if (store.ficha(); as f) {
        <header class="cab">
          <div class="av" aria-hidden="true">{{ f.iniciales }}</div>
          <div>
            <h1>{{ f.nombreCompleto }}</h1>
            <p class="sec">{{ f.rut }} · {{ f.edad }} años · {{ f.sexo }} · {{ f.estado }}</p>
            @if (f.programa) {
              <app-programa-badge [programa]="programa(f.programa)" [componenteE]="f.componenteE" />
              <span class="sec"> Semana {{ f.semanaActual }} de {{ f.duracionCicloSemanas }}</span>
            }
          </div>
          @if (f.planId) {
            <a class="boton" [routerLink]="['/sesiones']" [queryParams]="{ paciente: f.id }">Registrar sesión</a>
          }
        </header>

        @for (a of f.alertas; track $index) {
          <p class="alerta" role="status">⚠ {{ a }}</p>
        }

        <div class="dos">
          <app-card titulo="Datos">
            <dl>
              <dt>Teléfono</dt><dd>{{ f.telefono ?? '—' }}</dd>
              <dt>Previsión</dt><dd>{{ f.prevision ?? '—' }}</dd>
              <dt>Médico tratante</dt><dd>{{ f.medicoTratante ?? '—' }}</dd>
              <dt>Cuidador/a</dt><dd>{{ f.cuidadorNombre ?? '—' }} {{ f.cuidadorTelefono ?? '' }}</dd>
              <dt>Ayuda técnica</dt><dd>{{ f.ayudaTecnica }}</dd>
              <dt>Camina sin ayuda</dt><dd>{{ f.caminaSinAyuda }}</dd>
              <dt>Caídas último año</dt><dd>{{ f.caidasUltimoAnio }}</dd>
            </dl>
          </app-card>
          <app-card titulo="Antecedentes">
            <p>{{ f.diagnosticos ?? 'Sin diagnósticos registrados.' }}</p>
            <p class="sec">Fármacos: {{ f.farmacos ?? '—' }}</p>
            <div class="chips">
              @if (f.usaHipotensores) { <app-chip>Hipotensores</app-chip> }
              @if (f.usaPsicofarmacos) { <app-chip>Psicofármacos</app-chip> }
              @if (f.usaHipoglucemiantes) { <app-chip>Hipoglucemiantes</app-chip> }
            </div>
            <h3>Criterios de riesgo de caídas</h3>
            <ul class="lista">
              @for (c of f.criteriosRiesgo; track c.texto) {
                <li>{{ c.cumple ? '●' : '○' }} {{ c.texto }}</li>
              }
            </ul>
          </app-card>
        </div>

        <div class="dos">
          <app-card titulo="Evaluación funcional">
            <table>
              <thead><tr><th></th><th>Inicial</th><th>Actual</th></tr></thead>
              <tbody>
                <tr><td>SPPB</td><td>{{ f.evaluacionInicial?.sppbTotal ?? '—' }}</td><td>{{ f.evaluacionActual?.sppbTotal ?? '—' }}</td></tr>
                <tr><td>Velocidad de marcha (m/s)</td>
                  <td>{{ f.evaluacionInicial?.velocidadMarchaMs ?? null | number: '1.2-2' }}</td>
                  <td>{{ f.evaluacionActual?.velocidadMarchaMs ?? null | number: '1.2-2' }}</td></tr>
                <tr><td>TUG (s)</td><td>{{ f.evaluacionInicial?.tugSegundos ?? '—' }}</td><td>{{ f.evaluacionActual?.tugSegundos ?? '—' }}</td></tr>
                <tr><td>Sit-to-stand 30 s</td><td>{{ f.evaluacionInicial?.sitToStand30s ?? '—' }}</td><td>{{ f.evaluacionActual?.sitToStand30s ?? '—' }}</td></tr>
                <tr><td>EVA</td><td>{{ f.evaluacionInicial?.evaBasal ?? '—' }}</td><td>{{ f.evaluacionActual?.evaBasal ?? '—' }}</td></tr>
              </tbody>
            </table>
          </app-card>
          <app-card titulo="Objetivos del plan">
            @if (f.objetivos.length === 0) { <p class="sec">Sin objetivos definidos.</p> }
            @for (o of f.objetivos; track o.id) {
              <label class="check">
                <input type="checkbox" [checked]="o.logrado" (change)="alternar(o.id, $event)" />
                <span [class.hecho]="o.logrado">{{ o.texto }}</span>
              </label>
            }
          </app-card>
        </div>

        <app-card titulo="Sesiones">
          @if (f.sesiones.length === 0) { <p class="sec">Aún no hay sesiones registradas.</p> }
          <table>
            <thead><tr><th>Fecha</th><th>Sem.</th><th>N.º</th><th>Estado</th><th>Logro</th><th>EVA</th><th>PA pre</th><th>Banderas</th></tr></thead>
            <tbody>
              @for (s of f.sesiones; track s.id) {
                <tr>
                  <td>{{ s.fecha | date: 'dd-MM-yyyy' }}</td>
                  <td>{{ s.semana }}</td>
                  <td>{{ s.numeroSesion }}</td>
                  <td>{{ s.estado }}</td>
                  <td>{{ s.porcentajeLogrado | number: '1.0-0' }}%</td>
                  <td>{{ s.evaBasal ?? '—' }} → {{ s.evaPost ?? '—' }}</td>
                  <td>{{ s.pre.paSistolica ?? '—' }}/{{ s.pre.paDiastolica ?? '—' }}</td>
                  <td>@if (s.banderasRojas.length) { <app-chip tono="alerta">{{ s.banderasRojas.join(', ') }}</app-chip> }</td>
                </tr>
              }
            </tbody>
          </table>
        </app-card>
      }
    </section>
  `,
  styles: `
    .volver { color: var(--na-verde); text-decoration: none; }
    .cab { display: flex; gap: 16px; align-items: center; margin: 12px 0; flex-wrap: wrap; }
    .cab h1 { margin: 0; }
    .av { width: 56px; height: 56px; border-radius: 50%; background: var(--na-verde-claro); color: var(--na-verde-oscuro);
      display: grid; place-items: center; font-weight: 700; font-family: var(--na-fuente-titulo); }
    .boton { margin-left: auto; display: inline-flex; align-items: center; min-height: var(--na-control-alto); padding: 0 20px;
      border-radius: var(--na-radio); background: var(--na-verde); color: #fff; font-weight: 600; text-decoration: none; }
    .sec { color: var(--na-texto-sec); font-size: 0.9rem; }
    .error { background: var(--na-error-bg); color: var(--na-error-fg); padding: 8px 12px; border-radius: var(--na-radio); }
    .alerta { background: var(--na-alerta-bg); color: var(--na-alerta-fg); padding: 8px 12px; border-radius: var(--na-radio); }
    .dos { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 16px; margin: 16px 0; }
    dl { display: grid; grid-template-columns: auto 1fr; gap: 6px 16px; margin: 0; }
    dt { color: var(--na-texto-sec); } dd { margin: 0; }
    .chips { display: flex; gap: 8px; flex-wrap: wrap; }
    .lista { list-style: none; padding: 0; margin: 0; }
    table { width: 100%; border-collapse: collapse; }
    th, td { text-align: left; padding: 8px; border-bottom: 1px solid var(--na-borde); }
    th { color: var(--na-texto-sec); font-weight: 500; font-size: 0.85rem; }
    .check { display: flex; align-items: center; gap: 10px; min-height: var(--na-control-alto); }
    .check input { min-height: 0; width: 20px; height: 20px; }
    .hecho { text-decoration: line-through; color: var(--na-texto-sec); }
  `,
})
export class PacienteFichaPageComponent implements OnInit {
  /** Parámetro de ruta :id (withComponentInputBinding). */
  readonly id = input.required<string>();
  protected readonly store = inject(FichaStore);

  ngOnInit(): void {
    void this.store.cargar(this.id());
  }

  protected programa(p: string): ProgramaVivifrail {
    return p as ProgramaVivifrail;
  }

  protected alternar(objetivoId: string, e: Event): void {
    void this.store.alternarObjetivo(objetivoId, (e.target as HTMLInputElement).checked);
  }
}
