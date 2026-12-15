import { ChangeDetectionStrategy, Component, OnInit, computed, effect, inject, untracked } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ConfiguracionStore, IngresoStore } from '@application/state';
import {
  AyudaTecnica,
  BloqueAdicional,
  CalculoSppb,
  ClasificadorVivifrail,
  NuevoPaciente,
  ProgramaVivifrail,
  Sexo,
  TramoCaminata,
} from '@domain/index';
import { ButtonComponent } from '../../shared/button.component';
import { CardComponent } from '../../shared/card.component';
import { ProgramaBadgeComponent } from '../../shared/programa-badge.component';

const MINUTOS: Record<TramoCaminata, number> = { MenosDe10: 0, De10a30: 10, De30a45: 30, MasDe45: 45 };
const num = (v: unknown): number | null => (v === null || v === '' || v === undefined ? null : Number(v));
const txt = (v: string | null | undefined): string | null => (v && v.trim() ? v.trim() : null);

@Component({
  selector: 'app-paciente-nuevo-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, RouterLink, ButtonComponent, CardComponent, ProgramaBadgeComponent],
  template: `
    <section class="na-pagina">
      <a routerLink="/pacientes" class="volver">← Pacientes</a>
      <h1>Nuevo paciente</h1>

      @if (store.resultado(); as r) {
        <app-card titulo="Ingreso registrado">
          <p>
            SPPB {{ r.sppbTotal }}/12 · Programa
            <app-programa-badge [programa]="programaDe(r.programa)" [componenteE]="r.componenteE" />
          </p>
          @if (!r.planId) {
            <p class="aviso" role="status">
              {{ r.motivo ?? 'El paciente queda en espera: no se creó plan de tratamiento.' }}
            </p>
          }
          <a [routerLink]="['/pacientes', r.pacienteId]">Ir a la ficha</a>
        </app-card>
      } @else {
        <form [formGroup]="form" (ngSubmit)="enviar()" class="form">
          <app-card titulo="Datos personales" formGroupName="datos">
            <div class="rejilla">
              <label class="na-campo">Nombre completo<input formControlName="nombreCompleto" /></label>
              <label class="na-campo">RUT<input formControlName="rut" placeholder="12.345.678-5" /></label>
              <label class="na-campo">Fecha de nacimiento<input type="date" formControlName="fechaNacimiento" /></label>
              <label class="na-campo">Sexo
                <select formControlName="sexo">
                  @for (s of sexos; track s) { <option [value]="s">{{ s }}</option> }
                </select>
              </label>
              <label class="na-campo">Teléfono<input type="tel" formControlName="telefono" /></label>
              <label class="na-campo">Previsión<input formControlName="prevision" /></label>
              <label class="na-campo">Cuidador/a<input formControlName="cuidadorNombre" /></label>
              <label class="na-campo">Teléfono cuidador/a<input type="tel" formControlName="cuidadorTelefono" /></label>
              <label class="na-campo">Médico tratante<input formControlName="medicoTratante" /></label>
            </div>
          </app-card>

          <app-card titulo="Antecedentes" formGroupName="antecedentes">
            <div class="rejilla">
              <label class="na-campo ancho">Diagnósticos y comorbilidades
                <textarea formControlName="diagnosticosComorbilidades" rows="2"></textarea></label>
              <label class="na-campo ancho">Fármacos<textarea formControlName="farmacos" rows="2"></textarea></label>
              <label class="check"><input type="checkbox" formControlName="usaHipotensores" /> Usa hipotensores</label>
              <label class="check"><input type="checkbox" formControlName="usaPsicofarmacos" /> Usa psicofármacos</label>
              <label class="check"><input type="checkbox" formControlName="usaHipoglucemiantes" /> Usa hipoglucemiantes</label>
              <label class="na-campo">Ayuda técnica
                <select formControlName="ayudaTecnica">
                  @for (a of ayudas; track a) { <option [value]="a">{{ a }}</option> }
                </select>
              </label>
              <label class="na-campo">Caídas último año<input type="number" min="0" formControlName="caidasUltimoAnio" /></label>
              <label class="na-campo">Camina sin ayuda
                <select formControlName="caminaSinAyuda">
                  @for (t of tramos; track t.valor) { <option [value]="t.valor">{{ t.texto }}</option> }
                </select>
              </label>
            </div>
          </app-card>

          <app-card titulo="Evaluación médica previa" formGroupName="medica">
            <div class="rejilla">
              <label class="check"><input type="checkbox" formControlName="dolorToracico" /> Dolor torácico</label>
              <label class="check"><input type="checkbox" formControlName="sincope" /> Síncope</label>
              <label class="check"><input type="checkbox" formControlName="perdidaPeso" /> Pérdida de peso</label>
              <label class="check"><input type="checkbox" formControlName="enfermedadOsteoarticular" /> Enfermedad osteoarticular</label>
              <label class="check"><input type="checkbox" formControlName="htaNoControlada" /> HTA no controlada</label>
              <label class="check"><input type="checkbox" formControlName="fracturaReciente" /> Fractura reciente</label>
              <label class="na-campo ancho">Observaciones<textarea formControlName="observaciones" rows="2"></textarea></label>
            </div>
          </app-card>

          <app-card titulo="Evaluación funcional (SPPB)" formGroupName="funcional">
            <div class="rejilla">
              <label class="na-campo">Pies juntos (0-1)<input type="number" min="0" max="1" formControlName="equilibrioPiesJuntos" /></label>
              <label class="na-campo">Semi-tándem (0-1)<input type="number" min="0" max="1" formControlName="equilibrioSemitandem" /></label>
              <label class="na-campo">Tándem (0-2)<input type="number" min="0" max="2" formControlName="equilibrioTandem" /></label>
              <label class="na-campo">Marcha 4 m (0-4)<input type="number" min="0" max="4" formControlName="marcha4m" /></label>
              <label class="na-campo">Levantarse silla (0-4)<input type="number" min="0" max="4" formControlName="levantarseSilla" /></label>
              <label class="na-campo">Marcha 6 m (seg)<input type="number" step="0.1" min="0" formControlName="marchaSegundos6m" /></label>
              <label class="na-campo">TUG (seg)<input type="number" step="0.1" min="0" formControlName="tugSegundos" /></label>
              <label class="na-campo">Sit-to-stand 30 s<input type="number" min="0" formControlName="sitToStand30s" /></label>
              <label class="na-campo">EVA basal (0-10)<input type="number" min="0" max="10" formControlName="evaBasal" /></label>
              <label class="na-campo">Zona del dolor<input formControlName="evaZona" /></label>
              <label class="check"><input type="checkbox" formControlName="demencia" /> Demencia</label>
            </div>
            <p class="vista" aria-live="polite">
              @if (vista(); as v) {
                SPPB <strong>{{ v.sppb }}/12</strong> · Programa sugerido
                <app-programa-badge [programa]="v.programa" [componenteE]="v.componenteE && componenteEActivo()" />
                @if (!programaHabilitado(v.programa)) {
                  <span class="alerta" role="alert">El programa {{ v.programa }} no está habilitado en la configuración: no se podrá registrar.</span>
                }
              } @else {
                <span class="sec">Completa los componentes para ver el programa sugerido.</span>
              }
            </p>
          </app-card>

          <app-card titulo="Plan de tratamiento" formGroupName="plan">
            <div class="rejilla">
              <label class="na-campo">Fecha de inicio<input type="date" formControlName="fechaInicio" /></label>
              <label class="na-campo">Sesiones por semana<input type="number" min="1" max="5" formControlName="sesionesPorSemana" /></label>
              <label class="na-campo">Bloque adicional
                <select formControlName="bloqueAdicional">
                  <option value="Ninguno">Ninguno</option>
                  <option value="Isometricos" [disabled]="config.config()?.isometricosHabilitados === false">Isométricos (tendinopatía){{ config.config()?.isometricosHabilitados === false ? ' — deshabilitado' : '' }}</option>
                  <option value="Otro">Otro</option>
                </select>
              </label>
              <label class="na-campo">Descripción del bloque<input formControlName="bloqueAdicionalDescripcion" /></label>
              <label class="na-campo ancho">Objetivos (uno por línea)<textarea formControlName="objetivos" rows="3"></textarea></label>
            </div>
          </app-card>

          <app-card>
            <label class="check">
              <input type="checkbox" formControlName="consentimiento" /> El paciente otorga su consentimiento informado
            </label>
            @if (store.errores().length) {
              <ul class="error" role="alert">
                @for (m of store.errores(); track $index) { <li>{{ m }}</li> }
              </ul>
            }
            <div class="acciones">
              <app-button tipo="submit" [deshabilitado]="store.enviando()">Registrar ingreso</app-button>
            </div>
          </app-card>
        </form>
      }
    </section>
  `,
  styles: `
    .volver { color: var(--na-verde); text-decoration: none; }
    .form { display: grid; gap: 16px; margin-top: 12px; }
    .rejilla { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 4px 16px; margin-top: 8px; }
    .ancho { grid-column: 1 / -1; }
    .na-campo select, .na-campo textarea { padding: 8px 12px; border: 1px solid var(--na-borde-fuerte); border-radius: var(--na-radio); background: var(--na-superficie); }
    .check { display: flex; align-items: center; gap: 8px; min-height: var(--na-control-alto); }
    .check input { min-height: 0; width: 20px; height: 20px; }
    .vista { margin: 12px 0 0; display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
    .sec { color: var(--na-texto-sec); }
    .error { background: var(--na-error-bg); color: var(--na-error-fg); padding: 8px 12px 8px 28px; border-radius: var(--na-radio); }
    .aviso { background: var(--na-alerta-bg); color: var(--na-alerta-fg); padding: 8px 12px; border-radius: var(--na-radio); }
    .alerta { background: var(--na-alerta-bg); color: var(--na-alerta-fg); padding: 4px 12px; border-radius: var(--na-radio); }
    .acciones { margin-top: 12px; }
  `,
})
export class PacienteNuevoPageComponent implements OnInit {
  protected readonly store = inject(IngresoStore);
  protected readonly config = inject(ConfiguracionStore);
  private readonly fb = inject(FormBuilder).nonNullable;

  protected readonly sexos = Object.values(Sexo);
  protected readonly ayudas = Object.values(AyudaTecnica);
  protected readonly tramos: { valor: TramoCaminata; texto: string }[] = [
    { valor: 'MenosDe10', texto: 'Menos de 10 min' },
    { valor: 'De10a30', texto: '10 a 30 min' },
    { valor: 'De30a45', texto: '30 a 45 min' },
    { valor: 'MasDe45', texto: 'Más de 45 min' },
  ];

  protected readonly form = this.fb.group({
    datos: this.fb.group({
      nombreCompleto: '', rut: '', fechaNacimiento: '', sexo: Sexo.Femenino as string,
      telefono: '', prevision: '', cuidadorNombre: '', cuidadorTelefono: '', medicoTratante: '',
    }),
    antecedentes: this.fb.group({
      diagnosticosComorbilidades: '', farmacos: '', usaHipotensores: false, usaPsicofarmacos: false,
      usaHipoglucemiantes: false, ayudaTecnica: AyudaTecnica.Ninguna as string, caidasUltimoAnio: 0,
      caminaSinAyuda: 'MenosDe10' as TramoCaminata,
    }),
    medica: this.fb.group({
      dolorToracico: false, sincope: false, perdidaPeso: false, enfermedadOsteoarticular: false,
      htaNoControlada: false, fracturaReciente: false, observaciones: '',
    }),
    funcional: this.fb.group({
      equilibrioPiesJuntos: 0, equilibrioSemitandem: 0, equilibrioTandem: 0, marcha4m: 0, levantarseSilla: 0,
      marchaSegundos6m: '' as string | number, tugSegundos: '' as string | number, sitToStand30s: '' as string | number,
      evaBasal: '' as string | number, evaZona: '', demencia: false,
    }),
    plan: this.fb.group({
      fechaInicio: new Date().toLocaleDateString('sv-SE'), sesionesPorSemana: 2,
      bloqueAdicional: 'Ninguno' as BloqueAdicional, bloqueAdicionalDescripcion: '', objetivos: '',
    }),
    consentimiento: false,
  });

  private readonly valores = toSignal(this.form.valueChanges, { initialValue: this.form.getRawValue() });

  /** Vista previa con las mismas reglas de dominio que aplica el back. */
  protected readonly vista = computed(() => {
    const v = this.valores();
    const f = v.funcional;
    const a = v.antecedentes;
    if (!f || !a) return null;
    const vm = num(f.marchaSegundos6m);
    try {
      const sppb = CalculoSppb.total({
        equilibrioPiesJuntos: Number(f.equilibrioPiesJuntos), equilibrioSemitandem: Number(f.equilibrioSemitandem),
        equilibrioTandem: Number(f.equilibrioTandem), marcha4m: Number(f.marcha4m), levantarseSilla: Number(f.levantarseSilla),
      });
      const r = ClasificadorVivifrail.clasificar(sppb, MINUTOS[a.caminaSinAyuda as TramoCaminata], {
        caidasUltimoAnio: Number(a.caidasUltimoAnio) || 0,
        tugSegundos: num(f.tugSegundos) ?? 0,
        velocidadMarchaMs: vm && vm > 0 ? CalculoSppb.velocidadMarcha6m(vm) : Number.POSITIVE_INFINITY,
        demencia: !!f.demencia,
      });
      return { sppb, programa: r.programa, componenteE: r.componenteE };
    } catch {
      return null;
    }
  });

  constructor() {
    // Valor por defecto de la configuración; el layout la carga, así que puede llegar después de abrir la página.
    effect(() => {
      const n = this.config.config()?.sesionesPorSemanaPorDefecto;
      if (n) untracked(() => this.form.controls.plan.controls.sesionesPorSemana.setValue(n));
    });
  }

  ngOnInit(): void {
    this.store.reiniciar();
  }

  protected programaHabilitado(p: ProgramaVivifrail): boolean {
    const h = this.config.config()?.programasHabilitados;
    return !h || h.includes(p);
  }

  protected componenteEActivo(): boolean {
    return this.config.config()?.componenteEHabilitado !== false;
  }

  protected programaDe(p: string): ProgramaVivifrail {
    return p as ProgramaVivifrail;
  }

  protected async enviar(): Promise<void> {
    const v = this.form.getRawValue();
    const d = v.datos, an = v.antecedentes, m = v.medica, f = v.funcional, p = v.plan;
    const nuevo: NuevoPaciente = {
      nombreCompleto: d.nombreCompleto.trim(), rut: d.rut.trim(), fechaNacimiento: d.fechaNacimiento,
      sexo: d.sexo, telefono: d.telefono.trim(), prevision: txt(d.prevision), cuidadorNombre: txt(d.cuidadorNombre),
      cuidadorTelefono: txt(d.cuidadorTelefono), medicoTratante: txt(d.medicoTratante),
      antecedentes: {
        diagnosticosComorbilidades: an.diagnosticosComorbilidades.trim(), farmacos: txt(an.farmacos),
        usaHipotensores: an.usaHipotensores, usaPsicofarmacos: an.usaPsicofarmacos, usaHipoglucemiantes: an.usaHipoglucemiantes,
        ayudaTecnica: an.ayudaTecnica, caidasUltimoAnio: Number(an.caidasUltimoAnio) || 0, caminaSinAyuda: an.caminaSinAyuda,
      },
      evaluacionMedica: { ...m, observaciones: txt(m.observaciones) },
      evaluacionFuncional: {
        equilibrioPiesJuntos: Number(f.equilibrioPiesJuntos), equilibrioSemitandem: Number(f.equilibrioSemitandem),
        equilibrioTandem: Number(f.equilibrioTandem), marcha4m: Number(f.marcha4m), levantarseSilla: Number(f.levantarseSilla),
        marchaSegundos6m: num(f.marchaSegundos6m), tugSegundos: num(f.tugSegundos), sitToStand30s: num(f.sitToStand30s),
        evaBasal: num(f.evaBasal), evaZona: txt(f.evaZona), demencia: f.demencia,
      },
      plan: {
        fechaInicio: p.fechaInicio, sesionesPorSemana: Number(p.sesionesPorSemana), bloqueAdicional: p.bloqueAdicional,
        bloqueAdicionalDescripcion: p.bloqueAdicional === 'Otro' ? txt(p.bloqueAdicionalDescripcion) : null,
        objetivos: p.objetivos.split('\n').map((o) => o.trim()).filter(Boolean),
      },
      consentimiento: v.consentimiento,
    };
    await this.store.registrar(nuevo);
  }
}
