import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { SesionStore } from '@application/state';
import {
  BanderaRoja,
  BloquePlan,
  CalculoLogroSesion,
  Dosificacion,
  EstadoLogro,
  EstadoSesion,
  Sesion,
  SignosVitales,
} from '@domain/index';
import { CardComponent } from '../../shared/card.component';

const num = (v: string): number | null => (v.trim() === '' || isNaN(Number(v)) ? null : Number(v));
/** "120/80" → [120, 80]; admite espacios y una sola cifra. */
const parsePA = (v: string): [number | null, number | null] => {
  const [s, d] = v.split('/');
  return [num(s ?? ''), num(d ?? '')];
};
const ETIQUETA_BANDERA: Record<BanderaRoja, string> = {
  [BanderaRoja.DolorToracico]: 'Dolor u opresión torácica',
  [BanderaRoja.Disnea]: 'Disnea marcada',
  [BanderaRoja.Palpitaciones]: 'Palpitaciones',
  [BanderaRoja.Mareo]: 'Mareo',
  [BanderaRoja.PalidezSudoracion]: 'Palidez o sudoración fría',
  [BanderaRoja.Nauseas]: 'Náuseas',
  [BanderaRoja.DolorPatelar]: 'Dolor patelar > 3/10',
  [BanderaRoja.PresionAlta]: 'PA > 180/100 mmHg',
};
const ORDEN_BANDERAS: BanderaRoja[] = [
  BanderaRoja.DolorToracico,
  BanderaRoja.Disnea,
  BanderaRoja.Palpitaciones,
  BanderaRoja.Mareo,
  BanderaRoja.PalidezSudoracion,
  BanderaRoja.Nauseas,
  BanderaRoja.DolorPatelar,
  BanderaRoja.PresionAlta,
];
/** Color de cada bloque (borde izquierdo y leyenda del avance). */
const COLOR_BLOQUE: Record<string, string> = { iso: '#0F6B63', fue: '#E8A400', car: '#E25C5C', equ: '#7A4E9A', fle: '#6F7FC0' };
const NOMBRE_CORTO: Record<string, string> = {
  iso: 'Isométricos',
  fue: 'Fuerza',
  car: 'Cardiovascular',
  equ: 'Equilibrio (E)',
  fle: 'Flexibilidad',
};
const claveBloque = (b: BloquePlan): string => b.bloque.trim().slice(0, 3).toLowerCase();

@Component({
  selector: 'app-sesiones-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, RouterLink, DecimalPipe, CardComponent],
  template: `
    <div class="pagina">
      @if (!paciente()) {
        <h1 class="titulo">Registrar sesión</h1>
        <p>Elige un paciente desde su <a routerLink="/pacientes">ficha</a> para registrar una sesión.</p>
      }
      @if (store.cargando()) { <p>Cargando…</p> }
      @if (store.error(); as e) { <p class="error" role="alert">{{ e }}</p> }

      @if (store.guardada()) {
        <app-card titulo="Sesión registrada">
          @if (store.enCola()) {
            <p class="aviso" role="status">Sin conexión: la sesión quedó en cola y se enviará al volver la red.</p>
          } @else {
            <p>La sesión se guardó correctamente.</p>
          }
          <a [routerLink]="['/pacientes', paciente()]">Volver a la ficha</a>
        </app-card>
      } @else if (store.preparacion(); as p) {
        <div class="migas">
          <a routerLink="/pacientes">Pacientes</a><span aria-hidden="true">/</span>
          <a [routerLink]="['/pacientes', paciente()]">{{ p.pacienteNombre }}</a><span aria-hidden="true">/</span>
          <span>Sesión {{ p.numeroSesion }}</span>
        </div>

        <header class="cab">
          <div class="cab-izq">
            <div class="cab-fila">
              <h1 class="titulo">Semana {{ p.semana }} · Sesión {{ p.numeroSesion }}</h1>
              <span class="chip" [class]="'chip prog-' + claseProg(p.programa)">Programa {{ p.programa }}</span>
              @if (p.componenteE) { <span class="chip prog-e">+ E</span> }
            </div>
            <span class="sub">{{ p.pacienteNombre }} · {{ p.edad }} años{{ p.diagnosticos ? ' · ' + p.diagnosticos : '' }}{{ p.ayudaTecnica ? ' · ' + p.ayudaTecnica : '' }}</span>
          </div>
          <label class="fl fecha">Fecha
            <input class="inp" type="date" [value]="fecha()" (input)="fecha.set($any($event.target).value)" />
          </label>
        </header>

        @for (a of p.alertas; track $index) {
          <span class="oculto" role="status">{{ a }}</span>
        }

        <section class="dosif" aria-label="Ajuste de dosificación">
          <span class="dosif-txt"><strong>Dosificación sugerida:</strong> {{ p.motivoSugerencia }}</span>
          <div role="radiogroup" aria-label="Dosificación de esta semana" class="pildoras">
            <button type="button" role="radio" class="pil" [class.sel]="dosificacion() === 'Mantener'" [attr.aria-checked]="dosificacion() === 'Mantener'" (click)="dosificacion.set('Mantener')">Mantener</button>
            <button type="button" role="radio" class="pil" [class.sel]="dosificacion() === 'Avanzar'" [attr.aria-checked]="dosificacion() === 'Avanzar'" (click)="dosificacion.set('Avanzar')">Avanzar</button>
          </div>
        </section>

        <div class="cols">
          <div class="col-prin">
            <section class="card" aria-labelledby="v-h">
              <h2 id="v-h" class="h2">1 · Signos vitales y tolerancia</h2>
              <div class="scroll">
                <table class="t-vit">
                  <thead><tr><th class="th">Parámetro</th><th class="th">Pre-sesión (reposo)</th><th class="th">Post-sesión (calma)</th><th class="th">Criterio de seguridad</th></tr></thead>
                  <tbody>
                    <tr>
                      <td class="td neg c-param">Presión arterial</td>
                      <td class="td" data-l="Pre-sesión"><input class="inp" type="text" aria-label="Presión arterial pre" placeholder="___ / ___ mmHg" (input)="alPaPre($any($event.target).value)" /></td>
                      <td class="td" data-l="Post-sesión"><input class="inp" type="text" aria-label="Presión arterial post" placeholder="___ / ___ mmHg" (input)="alPaPost($any($event.target).value)" /></td>
                      <td class="td hint c-crit">Suspender si > {{ p.umbrales.paSistolica }}/{{ p.umbrales.paDiastolica }} mmHg o mareo ortostático</td>
                    </tr>
                    <tr>
                      <td class="td neg c-param">Frecuencia cardíaca</td>
                      <td class="td" data-l="Pre-sesión"><input class="inp" type="text" aria-label="Frecuencia cardíaca pre" placeholder="lpm" (input)="fc.set(num($any($event.target).value))" /></td>
                      <td class="td" data-l="Post-sesión"><input class="inp" type="text" aria-label="Frecuencia cardíaca post" placeholder="lpm" (input)="fcPost.set(num($any($event.target).value))" /></td>
                      <td class="td hint c-crit">Vigilar taquicardia o palpitaciones</td>
                    </tr>
                    <tr>
                      <td class="td neg c-param">Saturación O₂</td>
                      <td class="td" data-l="Pre-sesión"><input class="inp" type="text" aria-label="Saturación O₂ pre" placeholder="%" (input)="spo2.set(num($any($event.target).value))" /></td>
                      <td class="td" data-l="Post-sesión"><input class="inp" type="text" aria-label="Saturación O₂ post" placeholder="%" (input)="spo2Post.set(num($any($event.target).value))" /></td>
                      <td class="td hint c-crit">Vigilar disnea o cianosis distal</td>
                    </tr>
                    <tr>
                      <td class="td neg c-param">Escala de Borg (0–10)</td>
                      <td class="td" data-l="Pre-sesión"><input class="inp" type="text" aria-label="Escala de Borg (0–10) pre" placeholder="/ 10" (input)="borg.set(num($any($event.target).value))" /></td>
                      <td class="td" data-l="Post-sesión"><input class="inp" type="text" aria-label="Escala de Borg (0–10) post" placeholder="/ 10" (input)="borgPost.set(num($any($event.target).value))" /></td>
                      <td class="td hint c-crit">Debe poder hablar con comodidad</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              @if (paSobreUmbral()) {
                <div class="caja-error" role="alert">PA sobre {{ p.umbrales.paSistolica }}/{{ p.umbrales.paDiastolica }}: la sesión se suspenderá.</div>
              }
              <div class="eva">
                <span id="eva-l" class="eva-l">{{ etiquetaEva(p.diagnosticos) }} (EVA basal) @if (evaPre() !== null) { · <span class="verde">{{ evaPre() }} / 10</span> }</span>
                <div role="radiogroup" aria-labelledby="eva-l" class="eva-rej">
                  @for (n of escalaEva; track n) {
                    <button type="button" role="radio" class="eva-b" [class.sel]="evaPre() === n" [attr.aria-checked]="evaPre() === n" (click)="evaPre.set(n)">{{ n }}</button>
                  }
                </div>
              </div>
            </section>

            @for (bl of p.bloques; track bl.bloque) {
              <section class="card" [style.border-left]="'5px solid ' + colorBloque(bl)">
                <div class="bl-cab">
                  <div class="bl-t">
                    <h2 class="h2">{{ bl.titulo }}</h2>
                    <span class="hint">{{ bl.nota }}</span>
                  </div>
                  <span class="bl-pct">{{ porcentajeBloque(bl) * 100 | number: '1.0-0' }}%</span>
                </div>
                <div class="scroll">
                  <table class="t-ej">
                    <thead><tr><th class="th c-nom">Ejercicio</th><th class="th">Ejecución</th><th class="th c-dosis">Dosis</th><th class="th c-logro">Logrado</th></tr></thead>
                    <tbody>
                      @for (e of bl.ejercicios; track e.id) {
                        <tr>
                          <td class="td c-nom-td"><span class="neg">{{ e.nombre }}</span>@if (e.paginaReferencia) {<br /><span class="hint">Pág. {{ e.paginaReferencia }}</span>}</td>
                          <td class="td hint ejec" data-l="Ejecución">{{ e.ejecucion }}</td>
                          <td class="td dosis" data-l="Dosis">{{ dosisDe(e) ?? 'Sin dosis' }}</td>
                          <td class="td">
                            <div role="radiogroup" [attr.aria-label]="'Logro de ' + e.nombre" class="logro">
                              <button type="button" role="radio" class="lg completo" [class.sel]="logroDe(e.id) === 'Completo'" [attr.aria-checked]="logroDe(e.id) === 'Completo'" (click)="fijarLogro(e.id, 'Completo')">Completo</button>
                              <button type="button" role="radio" class="lg parcial" [class.sel]="logroDe(e.id) === 'Parcial'" [attr.aria-checked]="logroDe(e.id) === 'Parcial'" (click)="fijarLogro(e.id, 'Parcial')">Parcial</button>
                              <button type="button" role="radio" class="lg no" [class.sel]="logroDe(e.id) === 'NoRealizado'" [attr.aria-checked]="logroDe(e.id) === 'NoRealizado'" (click)="fijarLogro(e.id, 'NoRealizado')">No</button>
                            </div>
                          </td>
                        </tr>
                      }
                    </tbody>
                  </table>
                </div>
              </section>
            }

            <section class="card" aria-labelledby="rf-h" style="border-color: #F3B4B4">
              <h2 id="rf-h" class="h2">Banderas rojas durante la sesión</h2>
              <span class="hint">Marca si apareció alguna. La sesión queda registrada como suspendida y se avisa en el panel.</span>
              <div class="banderas">
                @for (b of banderas; track b.valor) {
                  <button type="button" class="band" [class.sel]="banderaActiva(b.valor)" [attr.aria-pressed]="banderaActiva(b.valor)" (click)="alternarBandera(b.valor)">{{ b.texto }}</button>
                }
              </div>
              @if (suspendida()) {
                <div class="caja-error" role="alert"><strong>Sesión suspendida.</strong> Detener el ejercicio, controlar signos vitales y derivar a evaluación médica antes de retomar.</div>
              }
            </section>

            <section class="card" aria-labelledby="o-h">
              <h2 id="o-h" class="h2">Cierre de la sesión</h2>
              <div class="rej2">
                <label class="fl">EVA tendón post-sesión (0–10)<input class="inp" type="text" placeholder="Ej.: 2" (input)="evaPost.set(num($any($event.target).value))" /></label>
                <label class="fl">¿Avanza de semana?
                  <select class="inp" [disabled]="suspendida()" [ngModel]="avanzaSemana" (ngModelChange)="avanzaSemana = $event">
                    <option [ngValue]="true">Sí, pasa a semana {{ p.semana + 1 }}</option>
                    <option [ngValue]="false">Repetir semana {{ p.semana }}</option>
                  </select>
                </label>
              </div>
              @if (evaInvalida()) {
                <div class="caja-error" role="alert">El EVA debe estar entre 0 y {{ p.umbrales.evaMaxima }}.</div>
              }
              <label class="fl">Observaciones (ejercicios completados, tolerancia, ajustes)
                <textarea class="ta" rows="3" [(ngModel)]="observaciones"></textarea>
              </label>
              <label class="fl">Indicaciones para el domicilio
                <textarea class="ta" rows="2" placeholder="Retirar alfombras sueltas, buena iluminación, calzado cerrado antideslizante, proteína después del ejercicio…" [(ngModel)]="indicaciones"></textarea>
              </label>
            </section>

            <div class="acciones">
              <a class="btn" [routerLink]="['/pacientes', paciente()]">Guardar borrador</a>
              <button type="button" class="btn" (click)="imprimir()">Imprimir pauta para el paciente</button>
              <button type="button" class="btn primario" [disabled]="store.guardando() || evaInvalida()" (click)="guardar()">Guardar sesión</button>
            </div>
          </div>

          <aside class="lateral">
            <section class="card compacta" aria-labelledby="av-h" style="gap: 12px">
              <h2 id="av-h" class="h2" style="font-size: 15px">Avance de la sesión</h2>
              <div class="av-num">
                <span class="av-n">{{ logroTotal() * 100 | number: '1.0-0' }}%</span>
                <span class="av-t">ejercicios logrados</span>
              </div>
              <span class="av-barra"><span class="av-barra-i" [style.width.%]="logroTotal() * 100"></span></span>
              @for (bl of p.bloques; track bl.bloque) {
                <div class="av-fila">
                  <span class="av-leyenda"><span class="cuadro" [style.background]="colorBloque(bl)"></span>{{ nombreCorto(bl) }}</span>
                  <span class="neg">{{ porcentajeBloque(bl) * 100 | number: '1.0-0' }}%</span>
                </div>
              }
              <span class="hint">Este porcentaje alimenta la reportería del paciente.</span>
            </section>
            @if (p.alertas.length) {
              <section class="alertas">
                <h2>Alertas clínicas</h2>
                @for (a of p.alertas; track $index) { <p>{{ a }}</p> }
              </section>
            }
            @if (p.semanaAnterior; as s) {
              <section class="card compacta" style="gap: 8px">
                <h2 class="h2" style="font-size: 15px">Semana anterior</h2>
                <span style="font-size: 14px">Logró {{ s.logro * 100 | number: '1.0-0' }}% · EVA {{ s.evaBasal ?? '—' }} → {{ s.evaPost ?? '—' }}</span>
                @if (s.observaciones) { <span class="hint">{{ s.observaciones }}</span> }
              </section>
            }
          </aside>
        </div>
      }
    </div>
  `,
  styles: `
    :host { display: block; box-sizing: border-box; padding: 32px clamp(16px, 3vw, 40px); }
    .pagina { max-width: 1160px; margin: 0 auto; display: flex; flex-direction: column; gap: 20px; }
    .migas { font-size: 13px; color: #56635f; display: flex; gap: 6px; flex-wrap: wrap; }
    .migas a { font-weight: 500; }
    .cab { display: flex; flex-wrap: wrap; gap: 16px; justify-content: space-between; align-items: flex-end; }
    .cab-izq { display: flex; flex-direction: column; gap: 6px; }
    .cab-fila { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
    .titulo { margin: 0; font-family: var(--na-fuente-titulo); font-size: 26px; }
    .chip { padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 700; background: #e8ecea; color: #2e3a37; }
    .prog-a { background: #fbe3ec; color: #8c1f47; }
    .prog-b { background: #fdf3c4; color: #6b5300; }
    .prog-c { background: #eef4cf; color: #4a5410; }
    .prog-d { background: #ddf1fa; color: #0b5672; }
    .prog-e { background: #efe6f5; color: #5b3577; }
    .sub { font-size: 14px; color: #56635f; }
    .fl { display: flex; flex-direction: column; gap: 6px; font-size: 13px; font-weight: 600; }
    .inp { min-height: 44px; width: 100%; box-sizing: border-box; padding: 0 10px; border: 1px solid #d3dad7; border-radius: 10px; font: inherit; font-size: 14px; font-weight: 400; color: #17211f; background: #fff; }
    .ta { padding: 12px; border: 1px solid #d3dad7; border-radius: 10px; font: inherit; font-size: 14px; font-weight: 400; resize: vertical; color: #17211f; min-height: 0; }
    .hint { font-size: 12px; color: #56635f; font-weight: 400; line-height: 1.4; }
    .th { padding: 8px 6px; font-weight: 600; border-bottom: 1px solid #e1e6e4; text-align: left; color: #56635f; font-size: 12px; }
    .td { padding: 10px 6px; border-bottom: 1px solid #edf1ef; vertical-align: top; }
    .neg { font-weight: 600; }
    .card { background: #fff; border: 1px solid #e1e6e4; border-radius: 16px; padding: 24px; display: flex; flex-direction: column; gap: 16px; }
    .card.compacta { padding: 20px; }
    .h2 { margin: 0; font-family: var(--na-fuente-titulo); font-size: 17px; }
    .error { background: var(--na-error-bg); color: var(--na-error-fg); padding: 8px 12px; border-radius: 10px; }
    .aviso { background: var(--na-alerta-bg); color: var(--na-alerta-fg); padding: 8px 12px; border-radius: 10px; }
    .caja-error { background: #feecec; border-radius: 12px; padding: 12px 14px; font-size: 14px; color: #7f1d1d; line-height: 1.45; }
    .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
    .dosif { background: #e3f1ef; border-radius: 14px; padding: 14px 18px; display: flex; flex-wrap: wrap; gap: 10px 20px; align-items: center; justify-content: space-between; }
    .dosif-txt { font-size: 14px; line-height: 1.5; color: #0a4f49; flex: 1 1 420px; }
    .pildoras { display: flex; gap: 6px; flex-wrap: wrap; }
    .pil { min-height: 40px; padding: 0 14px; border-radius: 999px; border: 1px solid #aeb8b4; background: #fff; color: #17211f; font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; }
    .pil.sel { border-color: #0f6b63; background: #0f6b63; color: #fff; }
    .cols { display: flex; flex-wrap: wrap; gap: 20px; align-items: flex-start; }
    .col-prin { flex: 999 1 600px; min-width: 0; display: flex; flex-direction: column; gap: 20px; }
    .lateral { flex: 1 1 260px; min-width: 0; position: sticky; top: 20px; display: flex; flex-direction: column; gap: 16px; }
    .scroll { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; font-size: 14px; }
    .t-vit { min-width: 560px; }
    .t-ej { min-width: 620px; }
    .c-nom { width: 30%; }
    .c-dosis { width: 120px; }
    .c-logro { width: 210px; }
    .fecha { width: 180px; }
    .eva { display: flex; flex-direction: column; gap: 8px; }
    .eva-l { font-size: 13px; font-weight: 600; }
    .verde { color: #0f6b63; }
    .eva-rej { display: grid; grid-template-columns: repeat(11, minmax(0, 1fr)); gap: 6px; }
    .eva-b { min-height: 44px; border-radius: 10px; border: 1px solid #d3dad7; background: #fff; color: #17211f; font: inherit; font-size: 14px; font-weight: 600; cursor: pointer; padding: 0; }
    .eva-b.sel { border-color: #0f6b63; background: #0f6b63; color: #fff; }
    .bl-cab { display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 8px; }
    .bl-t { display: flex; flex-direction: column; gap: 4px; }
    .bl-pct { font-size: 13px; font-weight: 600; padding: 4px 10px; border-radius: 999px; background: #f3f5f4; }
    .ejec { font-size: 13px; }
    .dosis { font-weight: 600; font-size: 13px; }
    .logro { display: flex; gap: 4px; }
    .lg { min-height: 36px; padding: 0 9px; border-radius: 8px; border: 1px solid #d3dad7; background: #fff; color: #56635f; font: inherit; font-size: 12px; font-weight: 600; cursor: pointer; }
    .lg.completo.sel { border-color: #86c99a; background: #dcfce7; color: #166534; }
    .lg.parcial.sel { border-color: #e2c36b; background: #fef3c7; color: #854d0e; }
    .lg.no.sel { border-color: #e9a0a0; background: #fee2e2; color: #991b1b; }
    .banderas { display: flex; flex-wrap: wrap; gap: 8px; }
    .band { min-height: 40px; padding: 0 12px; border-radius: 999px; border: 1px solid #d3dad7; background: #fff; color: #17211f; font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; }
    .band.sel { border-color: #e9a0a0; background: #fee2e2; color: #991b1b; }
    .rej2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 14px; }
    .acciones { display: flex; flex-wrap: wrap; gap: 10px; justify-content: flex-end; }
    .btn { display: inline-flex; align-items: center; min-height: 48px; padding: 0 18px; border-radius: 10px; border: 1px solid #d3dad7; background: #fff; color: #17211f; font: inherit; font-size: 14px; font-weight: 600; text-decoration: none; cursor: pointer; }
    .btn.primario { padding: 0 22px; background: #0f6b63; border-color: #0f6b63; color: #fff; }
    .btn:disabled { opacity: 0.6; cursor: not-allowed; }
    .av-num { display: flex; align-items: baseline; gap: 6px; }
    .av-n { font-family: var(--na-fuente-titulo); font-size: 34px; font-weight: 700; }
    .av-t { font-size: 13px; color: #56635f; }
    .av-barra { height: 8px; border-radius: 4px; background: #e8ecea; display: block; }
    .av-barra-i { display: block; height: 8px; border-radius: 4px; background: #0f6b63; }
    .av-fila { display: flex; justify-content: space-between; font-size: 13px; gap: 8px; }
    .av-leyenda { display: flex; align-items: center; gap: 8px; }
    .cuadro { width: 10px; height: 10px; border-radius: 3px; display: inline-block; }
    .alertas { background: #fdf0e1; border-radius: 16px; padding: 16px 18px; display: flex; flex-direction: column; gap: 6px; }
    .alertas h2 { margin: 0; font-size: 14px; font-weight: 600; color: #8a3b05; font-family: inherit; }
    .alertas p { margin: 0; font-size: 14px; line-height: 1.5; color: #4a2306; }

    /* ===== Tablet: el panel lateral baja y se reparte en columnas ===== */
    @media (max-width: 1023px) {
      .lateral { position: static; flex: 1 1 100%; display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); align-items: start; }
    }

    /* ===== Tablet y teléfono: el menú lateral resta ancho, las tablas pasan a tarjetas ===== */
    @media (max-width: 1023px) {
      /* tablas → tarjetas apiladas */
      .scroll { overflow-x: visible; }
      .t-vit, .t-ej { min-width: 0; }
      table, thead, tbody, tr, td { display: block; width: 100%; box-sizing: border-box; }
      thead { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
      .td { border-bottom: 0; padding: 0; }
      td[data-l]::before { content: attr(data-l); display: block; font-size: 12px; font-weight: 600; color: #56635f; margin-bottom: 4px; }

      /* signos vitales: parámetro arriba, pre/post lado a lado, criterio al pie */
      .t-vit tr { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 10px; padding: 12px 0; border-bottom: 1px solid #edf1ef; }
      .t-vit tr:last-child { border-bottom: 0; }
      .t-vit .c-param, .t-vit .c-crit { grid-column: 1 / -1; }
      .t-vit .c-crit { order: 3; }
      .t-vit .c-param { font-size: 15px; }

      /* ejercicios: una tarjeta por ejercicio */
      .t-ej tr { display: flex; flex-direction: column; gap: 8px; padding: 14px 12px; margin-bottom: 10px; border: 1px solid #e1e6e4; border-radius: 12px; background: #fbfcfc; }
      .t-ej tr:last-child { margin-bottom: 0; }
      .t-ej .c-nom-td { font-size: 15px; }
      .ejec { font-size: 13px; }
      .t-ej .dosis::before, .t-ej .ejec::before { font-size: 11px; text-transform: uppercase; letter-spacing: .04em; }
      .logro { width: 100%; gap: 8px; }
      .lg { flex: 1; min-height: 44px; font-size: 14px; }
    }

    /* ===== Teléfono: sin desborde, filas convertidas en tarjetas ===== */
    @media (max-width: 767px) {
      :host { padding: 16px 12px 24px; }
      .pagina { gap: 14px; }
      .titulo { font-size: 22px; }
      .fecha { width: 100%; }
      .cab { align-items: stretch; }
      .card { padding: 16px; gap: 14px; }
      .card.compacta { padding: 16px; }
      .dosif { padding: 14px; }
      .dosif-txt { flex-basis: 100%; }
      .pildoras { width: 100%; }
      .pil { flex: 1; min-height: 44px; }
      .lateral { grid-template-columns: 1fr; }

      .eva-rej { grid-template-columns: repeat(6, minmax(0, 1fr)); }
      .band { min-height: 44px; }
      .rej2 { grid-template-columns: 1fr; }
      .acciones { flex-direction: column-reverse; align-items: stretch; }
      .acciones .btn { justify-content: center; width: 100%; box-sizing: border-box; }
    }
  `,
})
export class SesionesPageComponent implements OnInit {
  /** Query param ?paciente=<id> (withComponentInputBinding). */
  readonly paciente = input<string | undefined>();
  protected readonly store = inject(SesionStore);
  protected readonly num = num;
  protected readonly escalaEva = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  protected readonly banderas = ORDEN_BANDERAS.map((b) => ({ valor: b, texto: ETIQUETA_BANDERA[b] }));

  protected readonly dosificacion = signal<'Mantener' | 'Avanzar'>('Mantener');
  protected readonly fecha = signal(new Date().toISOString().slice(0, 10));
  protected readonly pas = signal<number | null>(null);
  protected readonly pad = signal<number | null>(null);
  protected readonly fc = signal<number | null>(null);
  protected readonly spo2 = signal<number | null>(null);
  protected readonly borg = signal<number | null>(null);
  protected readonly evaPre = signal<number | null>(null);
  protected readonly evaPost = signal<number | null>(null);
  protected readonly pasPost = signal<number | null>(null);
  protected readonly padPost = signal<number | null>(null);
  protected readonly fcPost = signal<number | null>(null);
  protected readonly spo2Post = signal<number | null>(null);
  protected readonly borgPost = signal<number | null>(null);
  protected readonly marcadas = signal<ReadonlySet<BanderaRoja>>(new Set());
  protected readonly logros = signal<Record<string, string>>({});
  protected observaciones = '';
  protected indicaciones = '';
  protected avanzaSemana = false;

  protected readonly paSobreUmbral = computed(() => {
    const u = this.store.preparacion()?.umbrales;
    if (!u) return false;
    return (this.pas() ?? 0) > u.paSistolica || (this.pad() ?? 0) > u.paDiastolica;
  });
  protected readonly suspendida = computed(() => this.marcadas().size > 0 || this.paSobreUmbral());
  protected readonly evaInvalida = computed(() =>
    [this.evaPre(), this.evaPost()].some((v) => v !== null && (v < 0 || v > 10)),
  );
  protected readonly logroTotal = computed(() => {
    const p = this.store.preparacion();
    if (!p) return 0;
    const l = this.logros();
    return CalculoLogroSesion.porcentaje(
      p.bloques.flatMap((b) => b.ejercicios).map((e) => (l[e.id] ?? 'Completo') as EstadoLogro),
    );
  });

  ngOnInit(): void {
    const id = this.paciente();
    if (id) {
      void this.store.preparar(id).then(() => {
        const s = this.store.preparacion()?.dosificacionSugerida;
        if (s === 'Avanzar' || s === 'Mantener') this.dosificacion.set(s);
      });
    }
  }

  protected claseProg(programa: string): string {
    return (programa.trim()[0] ?? '').toLowerCase();
  }

  protected colorBloque(b: BloquePlan): string {
    return COLOR_BLOQUE[claveBloque(b)] ?? '#0F6B63';
  }

  protected nombreCorto(b: BloquePlan): string {
    return NOMBRE_CORTO[claveBloque(b)] ?? b.titulo;
  }

  protected porcentajeBloque(b: BloquePlan): number {
    const l = this.logros();
    return CalculoLogroSesion.porcentaje(b.ejercicios.map((e) => (l[e.id] ?? 'Completo') as EstadoLogro));
  }

  protected etiquetaEva(diagnosticos: string | null): string {
    return /patelar/i.test(diagnosticos ?? '') ? 'Dolor tendón patelar al llegar' : 'Dolor al llegar';
  }

  protected alPaPre(v: string): void {
    const [s, d] = parsePA(v);
    this.pas.set(s);
    this.pad.set(d);
  }

  protected alPaPost(v: string): void {
    const [s, d] = parsePA(v);
    this.pasPost.set(s);
    this.padPost.set(d);
  }

  protected imprimir(): void {
    window.print();
  }

  protected dosisDe(e: { dosisMantener: string | null; dosisAvanzar: string | null }): string | null {
    return this.dosificacion() === 'Avanzar' ? e.dosisAvanzar : e.dosisMantener;
  }

  protected banderaActiva(b: BanderaRoja): boolean {
    return this.marcadas().has(b) || (b === BanderaRoja.PresionAlta && this.paSobreUmbral());
  }

  protected alternarBandera(b: BanderaRoja): void {
    this.marcadas.update((s) => {
      const n = new Set(s);
      if (n.has(b)) n.delete(b);
      else n.add(b);
      return n;
    });
  }

  protected logroDe(id: string): string {
    return this.logros()[id] ?? 'Completo';
  }

  protected fijarLogro(id: string, valor: string): void {
    this.logros.update((l) => ({ ...l, [id]: valor }));
  }

  protected async guardar(): Promise<void> {
    const p = this.store.preparacion();
    if (!p) return;
    const banderas = [...this.marcadas()];
    if (this.paSobreUmbral() && !banderas.includes(BanderaRoja.PresionAlta)) banderas.push(BanderaRoja.PresionAlta);
    const post: SignosVitales | null =
      [this.pasPost(), this.padPost(), this.fcPost(), this.spo2Post(), this.borgPost()].every((v) => v === null)
        ? null
        : { paSistolica: this.pasPost(), paDiastolica: this.padPost(), fc: this.fcPost(), spo2: this.spo2Post(), borg: this.borgPost() };
    const l = this.logros();
    const hoy = new Date().toISOString().slice(0, 10);
    const sesion: Sesion = {
      id: crypto.randomUUID(), // idempotencia: la cola offline reenvía el mismo Id
      pacienteId: p.pacienteId,
      planId: p.planId,
      semana: p.semana,
      numeroSesion: p.numeroSesion,
      fecha: this.fecha() === hoy || !this.fecha() ? new Date() : new Date(this.fecha() + 'T12:00:00'),
      dosificacion: this.dosificacion() as Dosificacion,
      signosPre: { paSistolica: this.pas(), paDiastolica: this.pad(), fc: this.fc(), spo2: this.spo2(), borg: this.borg() },
      signosPost: post,
      evaBasal: this.evaPre(),
      evaPost: this.evaPost(),
      banderasRojas: banderas,
      estado: banderas.length ? EstadoSesion.Suspendida : EstadoSesion.Completada,
      observaciones: this.observaciones.trim() || null,
      indicacionesDomicilio: this.indicaciones.trim() || null,
      ejercicios: p.bloques.flatMap((b) => b.ejercicios).map((e) => ({
        ejercicioId: e.id,
        dosisIndicada: this.dosisDe(e),
        logrado: (l[e.id] ?? 'Completo') as EstadoLogro,
      })),
      avanzaSemana: banderas.length ? false : this.avanzaSemana,
    };
    await this.store.registrar(sesion);
  }
}
