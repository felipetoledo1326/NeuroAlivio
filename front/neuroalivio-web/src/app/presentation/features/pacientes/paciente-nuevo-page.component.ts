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
import { ProgramaBadgeComponent } from '../../shared/programa-badge.component';

type CampoSppb = 'equilibrioPiesJuntos' | 'equilibrioSemitandem' | 'equilibrioTandem' | 'marcha4m' | 'levantarseSilla';
const MINUTOS: Record<TramoCaminata, number> = { MenosDe10: 0, De10a30: 10, De30a45: 30, MasDe45: 45 };
const num = (v: unknown): number | null => (v === null || v === '' || v === undefined ? null : Number(v));
const txt = (v: string | null | undefined): string | null => (v && v.trim() ? v.trim() : null);

@Component({
  selector: 'app-paciente-nuevo-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, RouterLink, ProgramaBadgeComponent],
  template: `
    <div class="pagina">
      <div class="migas">
        <a routerLink="/pacientes">Pacientes</a><span aria-hidden="true">/</span><span>Nuevo paciente</span>
      </div>
      <header class="cab">
        <h1>Ingreso de paciente</h1>
        <span class="sub-cab">La evaluación funcional calcula el SPPB y sugiere el programa Vivifrail. Los campos con * son obligatorios.</span>
      </header>

      @if (store.resultado(); as r) {
        <section class="card" style="max-width: 640px">
          <h2 class="h2">Ingreso registrado</h2>
          <p class="res-linea">
            SPPB <strong>{{ r.sppbTotal }}/12</strong> · Programa
            <app-programa-badge [programa]="programaDe(r.programa)" [componenteE]="r.componenteE" />
          </p>
          @if (!r.planId) {
            <p class="aviso" role="status">
              {{ r.motivo ?? 'El paciente queda en espera: no se creó plan de tratamiento.' }}
            </p>
          }
          <div class="acciones">
            @if (iniciar && r.planId) {
              <a class="btn principal" [routerLink]="['/sesiones']" [queryParams]="{ paciente: r.pacienteId }">Iniciar semana 1</a>
            }
            <a class="btn" [class.principal]="!(iniciar && r.planId)" [routerLink]="['/pacientes', r.pacienteId]">Ir a la ficha</a>
          </div>
        </section>
      } @else {
        <div class="cuerpo">
          <form [formGroup]="form" (ngSubmit)="enviar()" class="form">
            <section class="card" formGroupName="datos" aria-labelledby="d-h">
              <h2 id="d-h" class="h2">1 · Datos personales</h2>
              <div class="grid">
                <label class="fl">Nombre completo *<input class="inp" type="text" formControlName="nombreCompleto" /></label>
                <label class="fl">RUT *<input class="inp" type="text" formControlName="rut" placeholder="12.345.678-9" /></label>
                <label class="fl">Fecha de nacimiento *<input class="inp" type="date" formControlName="fechaNacimiento" /></label>
                <label class="fl">Sexo
                  <select class="inp" formControlName="sexo">
                    @for (s of sexos; track s) { <option [value]="s">{{ s }}</option> }
                  </select>
                </label>
                <label class="fl">Teléfono *<input class="inp" type="tel" formControlName="telefono" placeholder="+56 9 …" /></label>
                <label class="fl">Previsión<input class="inp" type="text" formControlName="prevision" placeholder="FONASA / ISAPRE" /></label>
                <label class="fl">Cuidador o familiar a cargo<input class="inp" type="text" formControlName="cuidadorNombre" placeholder="Nombre" /></label>
                <label class="fl">Teléfono cuidador o familiar<input class="inp" type="tel" formControlName="cuidadorTelefono" placeholder="+56 9 …" /></label>
                <label class="fl">Médico tratante<input class="inp" type="text" formControlName="medicoTratante" placeholder="Dr./Dra." /></label>
              </div>
            </section>

            <section class="card" formGroupName="antecedentes" aria-labelledby="a-h">
              <h2 id="a-h" class="h2">2 · Antecedentes clínicos</h2>
              <label class="fl">Diagnósticos y comorbilidades *
                <textarea class="ta" rows="2" formControlName="diagnosticosComorbilidades" placeholder="Ej.: Tendinopatía patelar derecha, HTA, osteoporosis…"></textarea>
              </label>
              <label class="fl">Fármacos habituales
                <textarea class="ta" rows="2" formControlName="farmacos" placeholder="Nombre y dosis"></textarea>
                <span class="hint">Marca abajo si usa hipotensores o psicofármacos: el sistema lo mostrará como alerta en cada sesión.</span>
              </label>
              <div class="chips">
                <label class="chip"><input type="checkbox" formControlName="usaHipotensores" /><span>Hipotensores</span></label>
                <label class="chip"><input type="checkbox" formControlName="usaPsicofarmacos" /><span>Psicofármacos</span></label>
                <label class="chip"><input type="checkbox" formControlName="usaHipoglucemiantes" /><span>Hipoglucemiantes</span></label>
              </div>
              <div class="grid">
                <label class="fl">Ayuda técnica
                  <select class="inp" formControlName="ayudaTecnica">
                    @for (a of ayudas; track a.valor) { <option [value]="a.valor">{{ a.texto }}</option> }
                  </select>
                </label>
                <label class="fl">Caídas en el último año
                  <select class="inp" formControlName="caidasUltimoAnio">
                    <option [ngValue]="0">Ninguna</option>
                    <option [ngValue]="1">1 caída</option>
                    <option [ngValue]="2">2 o más caídas</option>
                  </select>
                </label>
                <label class="fl">Tiempo máximo que camina sin ayuda
                  <select class="inp" formControlName="caminaSinAyuda">
                    @for (t of tramos; track t.valor) { <option [value]="t.valor">{{ t.texto }}</option> }
                  </select>
                </label>
              </div>
            </section>

            <section class="card" formGroupName="medica" aria-labelledby="c-h">
              <div class="fila-t">
                <h2 id="c-h" class="h2">3 · Evaluación médica previa</h2>
                <span class="nota">Marca solo si aplica</span>
              </div>
              <span class="hint">Si se marca cualquiera, el programa queda en espera hasta contar con evaluación médica completa.</span>
              <label class="chk arriba"><input type="checkbox" formControlName="dolorToracico" /><span class="caja"></span><span>Dolor torácico en reposo o durante el ejercicio (últimos 6 meses)</span></label>
              <label class="chk arriba"><input type="checkbox" formControlName="sincope" /><span class="caja"></span><span>Síncope, pérdida de conocimiento o caída precedida de mareo (últimos 6 meses)</span></label>
              <label class="chk arriba"><input type="checkbox" formControlName="perdidaPeso" /><span class="caja"></span><span>Pérdida involuntaria de más del 10% del peso (últimos 6 meses)</span></label>
              <label class="chk arriba"><input type="checkbox" formControlName="enfermedadOsteoarticular" /><span class="caja"></span><span>Enfermedad ósea o articular que pueda empeorar con el ejercicio</span></label>
              <label class="chk arriba"><input type="checkbox" formControlName="htaNoControlada" /><span class="caja"></span><span>Hipertensión no controlada (> 180/100 mmHg) o hipotensión ortostática no controlada</span></label>
              <label class="chk arriba"><input type="checkbox" formControlName="fracturaReciente" /><span class="caja"></span><span>Fractura reciente (último mes) u otra contraindicación indicada por su médico</span></label>
              <label class="fl">Observaciones<textarea class="ta" rows="2" formControlName="observaciones"></textarea></label>
            </section>

            <section class="card" formGroupName="funcional" aria-labelledby="e-h">
              <h2 id="e-h" class="h2">4 · Evaluación funcional (SPPB)</h2>

              @for (g of grupos; track g.campo) {
                <fieldset class="grupo">
                  <legend>
                    <span class="g-t">{{ g.titulo }}</span>
                    <span class="hint">{{ g.ayuda }}</span>
                  </legend>
                  <div class="opciones">
                    @for (o of g.opciones; track o.valor) {
                      <button type="button" class="op" [attr.aria-pressed]="valorSppb(g.campo) === o.valor" (click)="fijar(g.campo, o.valor)">
                        <span class="op-t">{{ o.texto }}</span>
                        <span class="op-p">{{ o.valor === 1 ? '1 punto' : o.valor + ' puntos' }}</span>
                      </button>
                    }
                  </div>
                </fieldset>
              }

              <div class="bloque">
                <span class="g-t">Pruebas complementarias</span>
                <div class="grid">
                  <label class="fl">Velocidad de marcha 6 m (seg)<input class="inp" type="number" step="0.1" min="0" formControlName="marchaSegundos6m" placeholder="Ej.: 9.7" />
                    <span class="hint">El sistema calcula m/s. &lt; 0,8 m/s = riesgo de caídas.</span></label>
                  <label class="fl">Timed Up and Go (seg)<input class="inp" type="number" step="0.1" min="0" formControlName="tugSegundos" placeholder="Ej.: 23.4" />
                    <span class="hint">&lt; 10 normal · 10–20 fragilidad · &gt; 20 alto riesgo.</span></label>
                  <label class="fl">Sit to Stand 30 seg (reps)<input class="inp" type="number" min="0" formControlName="sitToStand30s" placeholder="Ej.: 7" /></label>
                </div>
              </div>

              <div class="bloque">
                <span class="g-t">Riesgo de caídas (marca los que aplican)</span>
                <div class="chk centro" aria-hidden="true"><span class="caja marcada-morada" [class.on]="riesgo().caidas"></span><span>2 o más caídas en el último año, o 1 que requirió atención médica</span></div>
                <div class="chk centro" aria-hidden="true"><span class="caja marcada-morada" [class.on]="riesgo().tug"></span><span>Timed Up and Go mayor a 20 segundos</span></div>
                <div class="chk centro" aria-hidden="true"><span class="caja marcada-morada" [class.on]="riesgo().marcha"></span><span>Velocidad de marcha en 6 m menor a 0,8 m/s</span></div>
                <label class="chk centro morada"><input type="checkbox" formControlName="demencia" /><span class="caja"></span><span>Diagnóstico de demencia</span></label>
              </div>

              <div class="grid">
                <label class="fl">Dolor basal (EVA 0–10)<input class="inp" type="number" min="0" max="10" formControlName="evaBasal" placeholder="Ej.: 6" /></label>
                <label class="fl">Zona del dolor<input class="inp" type="text" formControlName="evaZona" placeholder="Ej.: tendón rotuliano derecho" /></label>
              </div>
            </section>

            <section class="card" aria-labelledby="p-h">
              <h2 id="p-h" class="h2">5 · Plan y consentimiento</h2>
              <div class="contenido-plan" formGroupName="plan">
              <div class="grid">
                <label class="fl">Fecha de inicio<input class="inp" type="date" formControlName="fechaInicio" /></label>
                <label class="fl">Sesiones supervisadas por semana
                  <select class="inp" formControlName="sesionesPorSemana">
                    @for (n of sesionesOpc; track n) { <option [ngValue]="n">{{ n }}</option> }
                  </select>
                </label>
                <label class="fl">Bloque adicional
                  <select class="inp" formControlName="bloqueAdicional">
                    <option value="Ninguno">Ninguno</option>
                    <option value="Isometricos" [disabled]="config.config()?.isometricosHabilitados === false">Isométricos para tendinopatía{{ config.config()?.isometricosHabilitados === false ? ' — deshabilitado' : '' }}</option>
                    <option value="Otro">Otro (describir)</option>
                  </select>
                </label>
                @if (valores().plan?.bloqueAdicional === 'Otro') {
                  <label class="fl">Descripción del bloque<input class="inp" type="text" formControlName="bloqueAdicionalDescripcion" /></label>
                }
              </div>
              <label class="fl">Objetivos del tratamiento (uno por línea)
                <textarea class="ta" rows="2" formControlName="objetivos" placeholder="Ej.: levantarse de la silla sin apoyo, caminar 20 min sin pausa…"></textarea>
              </label>
              </div>
              <label class="chk arriba grande">
                <input type="checkbox" formControlName="consentimiento" /><span class="caja"></span>
                <span>El paciente (o su cuidador) fue informado del programa, sus riesgos y los criterios de detención, y acepta iniciar la atención kinésica.</span>
              </label>
              @if (store.errores().length) {
                <ul class="error" role="alert">
                  @for (m of store.errores(); track $index) { <li>{{ m }}</li> }
                </ul>
              }
            </section>

            <div class="pie">
              <a class="btn alto" routerLink="/panel">Cancelar</a>
              <button type="submit" class="btn alto contorno" [disabled]="store.enviando()" (click)="iniciar = false">Guardar y ver ficha</button>
              <button type="submit" class="btn alto principal" [disabled]="store.enviando()" (click)="iniciar = true">Guardar e iniciar semana 1</button>
            </div>
          </form>

          <aside class="lateral" aria-labelledby="res-h">
            <section class="card">
              <h2 id="res-h" class="h2">Resultado automático</h2>
              @if (vista(); as v) {
                <div class="total"><span class="total-n">{{ v.sppb }}</span><span class="total-s">/ 12 pts SPPB</span></div>
                <div class="linea"><span>Equilibrio</span><strong>{{ v.equilibrio }} / 4</strong></div>
                <div class="linea"><span>Marcha 4 m</span><strong>{{ v.marcha }} / 4</strong></div>
                <div class="linea"><span>Levantarse de la silla</span><strong>{{ v.silla }} / 4</strong></div>
                <div class="prog-bloque">
                  <span class="sub">Programa sugerido</span>
                  <div class="prog-fila">
                    <span class="pill" [style.background]="'var(--na-prog-' + letraProg(v.programa) + '-bg)'" [style.color]="'var(--na-prog-' + letraProg(v.programa) + '-fg)'">{{ v.programa }}</span>
                    @if (v.componenteE && componenteEActivo()) {
                      <span class="pill" style="background: #efe6f5; color: #5b3577">+ E</span>
                    }
                  </div>
                  <span class="prog-n">{{ descripcion(v.programa).nombre }}</span>
                  <span class="hint">{{ descripcion(v.programa).detalle }}</span>
                  @if (v.componenteE && componenteEActivo()) {
                    <span class="hint" style="color: #5b3577">Riesgo de caídas: se agrega el refuerzo E (equilibrio supervisado, revisión de fármacos, nutrición y medidas ambientales).</span>
                  }
                  @if (!programaHabilitado(v.programa)) {
                    <span class="alerta" role="alert">El programa {{ v.programa }} no está habilitado en la configuración: no se podrá registrar.</span>
                  }
                </div>
                <span class="hint pie-nota">La kinesióloga puede cambiar el programa sugerido. Se reevalúa el SPPB al final de cada ciclo.</span>
              } @else {
                <span class="hint">Completa los componentes para ver el programa sugerido.</span>
              }
            </section>
          </aside>
        </div>
      }
    </div>
  `,
  styles: `
    :host { display: block; box-sizing: border-box; padding: 32px clamp(16px, 3vw, 40px); }
    .pagina { max-width: 1160px; margin: 0 auto; display: flex; flex-direction: column; gap: 20px; }
    .migas { font-size: 13px; color: #56635f; display: flex; gap: 6px; }
    .migas a { font-weight: 500; }
    .cab { display: flex; flex-direction: column; gap: 4px; }
    h1 { margin: 0; font-family: var(--na-fuente-titulo); font-size: 26px; }
    .sub-cab { font-size: 14px; color: #56635f; }
    .cuerpo { display: flex; flex-wrap: wrap; gap: 20px; align-items: flex-start; }
    .form { flex: 999 1 560px; min-width: 0; display: flex; flex-direction: column; gap: 20px; }
    .lateral { flex: 1 1 280px; min-width: 0; position: sticky; top: 20px; display: flex; flex-direction: column; gap: 16px; }
    .card { background: #fff; border: 1px solid #e1e6e4; border-radius: 16px; padding: 24px; display: flex; flex-direction: column; gap: 16px; }
    .h2 { margin: 0; font-family: var(--na-fuente-titulo); font-size: 17px; }
    .fl { display: flex; flex-direction: column; gap: 6px; font-size: 13px; font-weight: 600; }
    .inp { min-height: 44px; width: 100%; box-sizing: border-box; padding: 0 12px; border: 1px solid #d3dad7; border-radius: 10px; font: inherit; font-size: 14px; font-weight: 400; color: #17211f; background: #fff; }
    .ta { min-height: 0; padding: 12px; border: 1px solid #d3dad7; border-radius: 10px; font: inherit; font-size: 14px; font-weight: 400; resize: vertical; color: #17211f; }
    .inp::placeholder, .ta::placeholder { color: #8a9692; }
    .inp[type=number] { appearance: textfield; -moz-appearance: textfield; }
    .inp[type=number]::-webkit-outer-spin-button, .inp[type=number]::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
    .contenido-plan { display: contents; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px; }
    .hint { font-size: 12px; color: #56635f; font-weight: 400; line-height: 1.4; }
    .sub { font-size: 12px; font-weight: 600; color: #56635f; text-transform: uppercase; letter-spacing: .05em; }
    .fila-t { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; }
    .nota { font-size: 12px; color: #56635f; }

    .chips { display: flex; flex-wrap: wrap; gap: 8px; }
    .chip { position: relative; display: inline-flex; }
    .chip input { position: absolute; opacity: 0; min-height: 0; width: 0; height: 0; }
    .chip span { display: inline-flex; align-items: center; min-height: 40px; padding: 0 14px; border-radius: 999px; border: 1px solid #d3dad7; background: #fff; color: #17211f; font-size: 13px; font-weight: 600; cursor: pointer; }
    .chip input:checked + span { border-color: #e0a266; background: #fdf0e1; color: #8a3b05; }
    .chip input:checked + span::before { content: '✓ '; white-space: pre; }
    .chip input:focus-visible + span { outline: 3px solid var(--na-verde); outline-offset: 2px; }

    .chk { position: relative; display: flex; gap: 12px; min-height: 40px; font-size: 14px; color: #17211f; cursor: pointer; }
    .chk.arriba { align-items: flex-start; line-height: 1.45; }
    .chk.centro { align-items: center; }
    .chk.grande { min-height: 44px; }
    .chk input { position: absolute; opacity: 0; min-height: 0; width: 0; height: 0; }
    .caja { width: 22px; height: 22px; border-radius: 6px; flex-shrink: 0; display: inline-flex; align-items: center; justify-content: center; background: #fff; border: 1.5px solid #aeb8b4; color: #fff; font-size: 13px; font-weight: 700; box-sizing: border-box; }
    .chk input:checked + .caja, .caja.on { background: #0f6b63; border-color: #0f6b63; }
    .chk input:checked + .caja::after, .caja.on::after { content: '✓'; }
    .chk.morada input:checked + .caja, .caja.marcada-morada.on { background: #7a4e9a; border-color: #7a4e9a; }
    .chk input:focus-visible + .caja { outline: 3px solid var(--na-verde); outline-offset: 2px; }

    .grupo { border: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; min-width: 0; }
    .grupo legend { padding: 0; margin-bottom: 8px; display: flex; flex-direction: column; gap: 2px; }
    .g-t { font-size: 14px; font-weight: 600; }
    .opciones { display: flex; flex-wrap: wrap; gap: 6px; }
    .op { min-height: 44px; padding: 6px 12px; border-radius: 10px; border: 1px solid #d3dad7; background: #fff; color: #17211f; font: inherit; font-size: 13px; cursor: pointer; display: flex; flex-direction: column; align-items: flex-start; gap: 2px; text-align: left; }
    .op[aria-pressed=true] { border-color: #0f6b63; background: #e3f1ef; color: #0a4f49; }
    .op-t { font-weight: 600; }
    .op-p { font-size: 11px; opacity: .8; }
    .bloque { display: flex; flex-direction: column; gap: 10px; padding-top: 12px; border-top: 1px solid #edf1ef; }

    .pie { display: flex; flex-wrap: wrap; gap: 10px; justify-content: flex-end; }
    .btn { display: inline-flex; align-items: center; min-height: 44px; padding: 0 16px; border-radius: 10px; border: 1px solid #d3dad7; background: #fff; color: #17211f; font: inherit; font-size: 14px; font-weight: 600; text-decoration: none; cursor: pointer; }
    .btn.alto { min-height: 48px; padding: 0 18px; }
    .btn.contorno { border-color: #0f6b63; color: #0a4f49; }
    .btn.principal { background: #0f6b63; border-color: #0f6b63; color: #fff; }
    .btn.alto.principal { padding: 0 22px; }
    .btn:disabled { opacity: .6; cursor: default; }
    .acciones { display: flex; flex-wrap: wrap; gap: 10px; }
    .res-linea { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; margin: 0; }

    .total { display: flex; align-items: baseline; gap: 8px; }
    .total-n { font-family: var(--na-fuente-titulo); font-size: 40px; font-weight: 700; }
    .total-s { font-size: 14px; color: #56635f; }
    .linea { display: flex; justify-content: space-between; font-size: 13px; }
    .linea span { color: #56635f; }
    .linea strong { font-weight: 600; }
    .prog-bloque { border-top: 1px solid #edf1ef; padding-top: 14px; display: flex; flex-direction: column; gap: 8px; }
    .prog-fila { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
    .pill { padding: 6px 14px; border-radius: 999px; font-size: 18px; font-weight: 700; }
    .prog-n { font-size: 14px; font-weight: 600; }
    .pie-nota { border-top: 1px solid #edf1ef; padding-top: 12px; }

    .error { background: var(--na-error-bg); color: var(--na-error-fg); padding: 8px 12px 8px 28px; border-radius: 10px; margin: 0; }
    .aviso, .alerta { background: var(--na-alerta-bg); color: var(--na-alerta-fg); padding: 8px 12px; border-radius: 10px; margin: 0; font-size: 13px; }

    @media (max-width: 1100px) {
      .lateral { position: static; flex-basis: 100%; }
    }
    @media (max-width: 768px) {
      :host { contain: inline-size; padding: 20px 16px; }
      .pagina, .cuerpo, .form { gap: 16px; }
      .card { padding: 16px; }
      h1 { font-size: 22px; }
      .chk { min-height: 44px; align-items: center; }
      .chk.arriba { align-items: flex-start; padding: 6px 0; }
    }
    @media (max-width: 640px) {
      .pie { flex-direction: column-reverse; }
      .pie .btn { width: 100%; justify-content: center; }
      .acciones .btn { flex: 1 1 100%; justify-content: center; }
      .op { flex: 1 1 calc(50% - 6px); }
    }
  `,
})
export class PacienteNuevoPageComponent implements OnInit {
  protected readonly store = inject(IngresoStore);
  protected readonly config = inject(ConfiguracionStore);
  private readonly fb = inject(FormBuilder).nonNullable;

  protected readonly sexos = Object.values(Sexo);
  protected readonly ayudas: { valor: string; texto: string }[] = [
    { valor: AyudaTecnica.Ninguna, texto: 'No usa' },
    { valor: AyudaTecnica.Baston, texto: 'Bastón' },
    { valor: AyudaTecnica.Andador, texto: 'Andador' },
    { valor: AyudaTecnica.SillaRuedas, texto: 'Silla de ruedas' },
  ];
  protected readonly sesionesOpc = [1, 2, 3, 4, 5];
  /** true cuando el usuario pulsó «Guardar e iniciar semana 1». */
  protected iniciar = false;

  protected readonly grupos: {
    campo: CampoSppb;
    titulo: string;
    ayuda: string;
    opciones: { valor: number; texto: string }[];
  }[] = [
    { campo: 'equilibrioPiesJuntos', titulo: 'Equilibrio · pies juntos', ayuda: 'Pies uno al lado del otro durante 10 segundos. Si puntúa 0, pasa directo a marcha.',
      opciones: [{ valor: 1, texto: 'Logra 10 s' }, { valor: 0, texto: 'Menos de 10 s' }] },
    { campo: 'equilibrioSemitandem', titulo: 'Equilibrio · semi-tándem', ayuda: 'Talón de un pie a la altura del dedo gordo del otro, 10 segundos.',
      opciones: [{ valor: 1, texto: 'Logra 10 s' }, { valor: 0, texto: 'Menos de 10 s' }] },
    { campo: 'equilibrioTandem', titulo: 'Equilibrio · tándem', ayuda: 'Talón en contacto con la punta del otro pie.',
      opciones: [{ valor: 2, texto: '10 s' }, { valor: 1, texto: '3 a 9 s' }, { valor: 0, texto: 'Menos de 3 s' }] },
    { campo: 'marcha4m', titulo: 'Velocidad de marcha 4 m', ayuda: 'Paso habitual, mejor de dos intentos.',
      opciones: [{ valor: 4, texto: '< 4,82 s' }, { valor: 3, texto: '4,82 – 6,20 s' }, { valor: 2, texto: '6,21 – 8,70 s' }, { valor: 1, texto: '> 8,70 s' }, { valor: 0, texto: 'Incapaz' }] },
    { campo: 'levantarseSilla', titulo: 'Levantarse de la silla · 5 repeticiones', ayuda: 'Brazos cruzados, lo más rápido posible.',
      opciones: [{ valor: 4, texto: '< 11,19 s' }, { valor: 3, texto: '11,20 – 13,69 s' }, { valor: 2, texto: '13,70 – 16,69 s' }, { valor: 1, texto: '16,70 – 59 s' }, { valor: 0, texto: '> 60 s o incapaz' }] },
  ];

  private static readonly DESCRIPCION: Record<string, { nombre: string; detalle: string }> = {
    A: { nombre: 'Limitación severa (discapacidad)', detalle: 'Marcha muy limitada o dependiente. Fuerza, equilibrio, flexibilidad y movilidad.' },
    B: { nombre: 'Limitación moderada (frágil)', detalle: 'Marcha con dificultad o ayuda. Fuerza, caminata fraccionada, equilibrio y flexibilidad.' },
    C: { nombre: 'Limitación leve (prefrágil)', detalle: 'Marcha autónoma con limitación leve. Fuerza, caminata, equilibrio y flexibilidad.' },
    D: { nombre: 'Sin limitación (robusto)', detalle: 'Marcha autónoma sin limitación. Fuerza, caminata, equilibrio y flexibilidad.' },
  };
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

  protected readonly valores = toSignal(this.form.valueChanges, { initialValue: this.form.getRawValue() });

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
      return {
        sppb, programa: r.programa, componenteE: r.componenteE,
        equilibrio: Number(f.equilibrioPiesJuntos) + Number(f.equilibrioSemitandem) + Number(f.equilibrioTandem),
        marcha: Number(f.marcha4m), silla: Number(f.levantarseSilla),
      };
    } catch {
      return null;
    }
  });

  /** Factores de riesgo de caídas derivados de los datos cargados (solo lectura). */
  protected readonly riesgo = computed(() => {
    const v = this.valores();
    const vm = num(v.funcional?.marchaSegundos6m);
    return {
      caidas: (Number(v.antecedentes?.caidasUltimoAnio) || 0) >= 2,
      tug: (num(v.funcional?.tugSegundos) ?? 0) > 20,
      marcha: !!vm && vm > 0 && CalculoSppb.velocidadMarcha6m(vm) < 0.8,
    };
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

  protected valorSppb(campo: CampoSppb): number {
    return Number(this.valores().funcional?.[campo]);
  }

  protected fijar(campo: CampoSppb, valor: number): void {
    this.form.controls.funcional.controls[campo].setValue(valor);
  }

  protected letraProg(p: string): string {
    return p.charAt(0).toLowerCase();
  }

  protected descripcion(p: string): { nombre: string; detalle: string } {
    return PacienteNuevoPageComponent.DESCRIPCION[p.charAt(0)] ?? { nombre: '', detalle: '' };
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
