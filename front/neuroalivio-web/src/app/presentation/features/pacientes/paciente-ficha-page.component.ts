import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FichaStore, PacientesStore } from '@application/state';
import { BloqueAdicional, EvaluacionResumen, PacienteFicha } from '@domain/index';

interface FilaEval {
  prueba: string;
  inicial: string;
  actual: string;
  ref: string;
  color: string;
}

const VERDE = '#166534';
const NARANJA = '#9a3412';
const NEUTRO = '#17211f';

const BLOQUES: { clave: string; etiqueta: string; color: string }[] = [
  { clave: 'Isometrico', etiqueta: 'Isométricos', color: '#0f6b63' },
  { clave: 'Fuerza', etiqueta: 'Fuerza', color: '#e8a400' },
  { clave: 'Cardiovascular', etiqueta: 'Cardiovascular', color: '#e25c5c' },
  { clave: 'Equilibrio', etiqueta: 'Equilibrio (E)', color: '#7a4e9a' },
  { clave: 'Flexibilidad', etiqueta: 'Flexibilidad', color: '#6f7fc0' },
];

@Component({
  selector: 'app-paciente-ficha-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, DatePipe, DecimalPipe],
  template: `
    <div class="pagina">
      <a class="volver" routerLink="/pacientes">← Pacientes</a>
      <section class="lista" aria-labelledby="lista-h">
        <div class="lista-t">
          <h2 id="lista-h">Pacientes</h2>
          <span class="mini">{{ lista.total() }} {{ lista.total() === 1 ? 'activo' : 'activos' }}</span>
        </div>
        <label class="buscar">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#56635F" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="M20 20l-3.5-3.5"></path></svg>
          <span class="sr">Buscar paciente</span>
          <input type="search" placeholder="Nombre o RUT" [value]="busqueda()" (input)="busqueda.set($any($event.target).value)" />
        </label>
        @for (p of filtrados(); track p.id) {
          <button type="button" class="pac" [class.sel]="p.id === id()" [attr.aria-current]="p.id === id() ? 'page' : 'false'" (click)="abrir(p.id)">
            <span class="pac-av">{{ iniciales(p.nombreCompleto) }}</span>
            <span class="pac-txt">
              <span class="pac-n">{{ p.nombreCompleto }}</span>
              <span class="pac-d">
                @if (store.ficha(); as f) {
                  @if (f.id === p.id && f.programa) {
                    Programa {{ f.programa }}{{ f.componenteE ? ' + E' : '' }} · Semana {{ f.semanaActual }} de {{ f.duracionCicloSemanas }}
                  } @else {
                    {{ estado(p.estado) }}
                  }
                } @else {
                  {{ estado(p.estado) }}
                }
              </span>
            </span>
          </button>
        }
        <a class="nuevo" routerLink="/pacientes/nuevo">Nuevo paciente</a>
      </section>

      <div class="der">
        @if (store.cargando()) { <p>Cargando…</p> }
        @if (store.error(); as e) { <p class="error" role="alert">{{ e }}</p> }

        @if (store.ficha(); as f) {
          <header class="cab">
            <div class="cab-i">
              <div class="av">{{ f.iniciales }}</div>
              <div class="cab-d">
                <div class="cab-n">
                  <h1>{{ f.nombreCompleto }}</h1>
                  @if (f.programa) {
                    <span class="chip" [style.background]="'var(--na-prog-' + letra(f.programa) + '-bg)'" [style.color]="'var(--na-prog-' + letra(f.programa) + '-fg)'">Programa {{ f.programa }}</span>
                  }
                  @if (f.componenteE) {
                    <span class="chip" style="background: #efe6f5; color: #5b3577">+ E riesgo de caídas</span>
                  }
                </div>
                <div class="meta">
                  <span>{{ f.edad }} años · {{ f.sexo }}</span><span>RUT {{ f.rut }}</span><span>Ayuda técnica: {{ ayuda(f.ayudaTecnica) }}</span>
                  @if (f.cuidadorNombre) { <span>Cuidador: {{ f.cuidadorNombre }}</span> }
                </div>
              </div>
            </div>
            <div class="acc">
              <a class="btn" routerLink="/reportes">Ver reporte</a>
              @if (f.planId) {
                <a class="btn primario" routerLink="/sesiones" [queryParams]="{ paciente: f.id }">Registrar sesión {{ f.proximaSesion }}</a>
              }
            </div>
          </header>

          @if (f.estado === 'EnEspera') {
            <section class="card espera" aria-labelledby="esp-h">
              <h2 id="esp-h" class="h2">En espera de autorización médica</h2>
              <p class="mini13">
                La evaluación médica previa tuvo contraindicaciones, por eso no tiene plan de tratamiento ni puede registrar sesiones.
                Cuando cuente con la autorización del médico, regístrala aquí para iniciar su programa.
              </p>
              @if (!formAbierto()) {
                <div><button type="button" class="btn primario" (click)="formAbierto.set(true)">Registrar autorización médica</button></div>
              } @else {
                <form class="auto" (submit)="autorizar($event, f.id)">
                  <label class="campo">Médico que autoriza
                    <input name="medico" [value]="aMedico()" (input)="aMedico.set($any($event.target).value)" />
                  </label>
                  <label class="campo">Observaciones (opcional)
                    <textarea name="obs" rows="2" [value]="aObs()" (input)="aObs.set($any($event.target).value)"></textarea>
                  </label>
                  <div class="auto-fila">
                    <label class="campo">Inicio del plan
                      <input type="date" name="inicio" [value]="aInicio()" (input)="aInicio.set($any($event.target).value)" />
                    </label>
                    <label class="campo">Sesiones por semana
                      <input type="number" name="ses" min="1" max="5" [value]="aSesiones()" (input)="aSesiones.set(+$any($event.target).value)" />
                    </label>
                    <label class="campo">Bloque adicional
                      <select name="bloque" [value]="aBloque()" (change)="aBloque.set($any($event.target).value)">
                        <option value="Ninguno">Ninguno</option>
                        <option value="Isometricos">Isométricos (tendinopatía)</option>
                        <option value="Otro">Otro</option>
                      </select>
                    </label>
                  </div>
                  @if (aBloque() === 'Otro') {
                    <label class="campo">Descripción del bloque
                      <input name="bloqueDesc" [value]="aBloqueDesc()" (input)="aBloqueDesc.set($any($event.target).value)" />
                    </label>
                  }
                  <label class="campo">Objetivos del tratamiento (uno por línea)
                    <textarea name="obj" rows="3" [value]="aObjetivos()" (input)="aObjetivos.set($any($event.target).value)"></textarea>
                  </label>
                  @for (e of store.erroresAutorizacion(); track e) { <p class="error" role="alert">{{ e }}</p> }
                  <div class="acc">
                    <button type="submit" class="btn primario" [disabled]="store.autorizando()">Autorizar e iniciar plan</button>
                    <button type="button" class="btn" (click)="formAbierto.set(false)">Cancelar</button>
                  </div>
                </form>
              }
            </section>
          }

          <div class="fila">
            <section class="card c422" aria-labelledby="ant-h">
              <div class="fila-t"><h2 id="ant-h" class="h2">Antecedentes</h2></div>
              <div class="col6">
                <span class="lbl">Diagnósticos y comorbilidades</span>
                <p class="diag">{{ f.diagnosticos ?? 'Sin diagnósticos registrados.' }}</p>
              </div>
              <div class="tiles2">
                <div class="tile"><span class="tile-t">Fármacos</span><span class="tile-v">{{ f.farmacos ?? '—' }}</span></div>
                <div class="tile"><span class="tile-t">Fármacos a vigilar</span><span class="tile-v">{{ vigilar(f) }}</span></div>
                <div class="tile"><span class="tile-t">Caídas último año</span><span class="tile-v">{{ f.caidasUltimoAnio }} {{ f.caidasUltimoAnio === 1 ? 'caída' : 'caídas' }}</span></div>
                <div class="tile"><span class="tile-t">Camina sin ayuda</span><span class="tile-v">{{ tramo(f.caminaSinAyuda) }}</span></div>
              </div>
              <div class="col10">
                <span class="lbl">Objetivos del tratamiento</span>
                @if (f.objetivos.length === 0) { <span class="mini">Sin objetivos definidos.</span> }
                @for (o of f.objetivos; track o.id) {
                  <label class="obj">
                    <input type="checkbox" class="sr" [checked]="o.logrado" (change)="alternar(o.id, $event)" />
                    <span class="caja" [class.on]="o.logrado" aria-hidden="true">{{ o.logrado ? '✓' : '' }}</span>
                    <span class="obj-t">{{ o.texto }}</span>
                  </label>
                }
              </div>
              @if (f.alertas.length) {
                <section class="alertas">
                  <span class="alertas-t">Alertas clínicas</span>
                  <span class="alertas-d">{{ f.alertas.join(' ') }}</span>
                </section>
              }
            </section>

            <section class="card c422" aria-labelledby="ev-h">
              <div class="fila-t envolver">
                <h2 id="ev-h" class="h2">Evaluación funcional</h2>
                @if (f.evaluacionInicial && f.evaluacionActual) {
                  <span class="mini13">{{ f.evaluacionInicial.fecha | date: 'd MMM' }} → {{ f.evaluacionActual.fecha | date: 'd MMM' }}</span>
                }
              </div>
              <div class="scroll">
                <table>
                  <thead><tr><th class="th">Prueba</th><th class="th">Inicial</th><th class="th">Última</th><th class="th col-ref">Referencia</th></tr></thead>
                  <tbody>
                    @for (r of filas(f); track r.prueba) {
                      <tr>
                        <td class="td">{{ r.prueba }}@if (r.ref) { <span class="ref-m">{{ r.ref }}</span> }</td>
                        <td class="td" style="color: #56635f">{{ r.inicial }}</td>
                        <td class="td" style="font-weight: 600" [style.color]="r.color">{{ r.actual }}</td>
                        <td class="td ref col-ref">{{ r.ref }}</td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
              <div class="col8">
                <span class="lbl">Criterios de riesgo de caídas</span>
                <div class="crit">
                  @for (c of f.criteriosRiesgo; track c.texto) {
                    <span class="crit-i" [class.cumple]="c.cumple">{{ c.texto }}</span>
                  }
                </div>
              </div>
              @if (f.planId) {
                <div class="col8">
                  <div class="avance"><span style="font-weight: 600">Avance del programa</span><span style="color: #56635f">Semana {{ f.semanaActual }} de {{ f.duracionCicloSemanas }}</span></div>
                  <span class="barra8"><span class="barra8-i" [style.width.%]="(f.semanaActual / f.duracionCicloSemanas) * 100"></span></span>
                  @if (f.semanaReevaluacion) { <span class="mini">Próxima reevaluación SPPB: semana {{ f.semanaReevaluacion }}</span> }
                </div>
              }
            </section>
          </div>

          <section class="card" aria-labelledby="hist-h">
            <div class="fila-t envolver">
              <h2 id="hist-h" class="h2">Historial de sesiones</h2>
              <span class="mini13">Toca una sesión para ver su detalle</span>
            </div>
            @if (f.sesiones.length === 0) { <p class="mini13">Aún no hay sesiones registradas.</p> }
            @for (s of f.sesiones; track s.id; let i = $index) {
              <div class="ses" [class.abierta]="abierta(i)">
                <button type="button" class="ses-b" [attr.aria-expanded]="abierta(i)" (click)="alternarSesion(i)">
                  <span class="ses-n">Sem. {{ s.semana }} · Sesión {{ s.numeroSesion }}</span>
                  <span class="ses-f">{{ s.fecha | date: 'dd MMM' }}</span>
                  <span class="pill">EVA {{ s.evaBasal ?? '—' }} → {{ s.evaPost ?? '—' }}</span>
                  @if (s.estado === 'Suspendida') {
                    <span class="pill" style="background: #feecec; color: #7f1d1d; border-color: #feecec">Suspendida</span>
                  } @else {
                    <span class="pill" [style.background]="s.porcentajeLogrado >= 80 ? '#dcfce7' : '#fef3c7'" [style.color]="s.porcentajeLogrado >= 80 ? '#166534' : '#854d0e'" style="border-color: transparent">{{ s.porcentajeLogrado | number: '1.0-0' }}% logrado</span>
                  }
                  <span class="ses-o">{{ s.observaciones ?? (s.banderasRojas.length ? 'Bandera roja: ' + s.banderasRojas.join(', ') : '') }}</span>
                  <span class="ses-v">{{ abierta(i) ? 'Ocultar' : 'Ver detalle' }}</span>
                </button>
                @if (abierta(i)) {
                  <div class="ses-det">
                    <div class="grid140">
                      <div class="tile"><span class="tile-t">PA pre → post</span><span class="tile-v sb">{{ s.pre.paSistolica ?? '—' }}/{{ s.pre.paDiastolica ?? '—' }} → {{ s.post.paSistolica ?? '—' }}/{{ s.post.paDiastolica ?? '—' }}</span></div>
                      <div class="tile"><span class="tile-t">FC pre → post</span><span class="tile-v sb">{{ s.pre.fc ?? '—' }} → {{ s.post.fc ?? '—' }} lpm</span></div>
                      <div class="tile"><span class="tile-t">SpO₂</span><span class="tile-v sb">{{ s.pre.spo2 !== null ? s.pre.spo2 + '%' : '—' }}</span></div>
                      <div class="tile"><span class="tile-t">Esfuerzo</span><span class="tile-v sb">{{ s.post.borg !== null ? 'Borg ' + s.post.borg : '—' }}</span></div>
                    </div>
                    @if (bloques(s.logroPorBloque, f.componenteE).length) {
                      <div class="grid120">
                        @for (b of bloques(s.logroPorBloque, f.componenteE); track b.etiqueta) {
                          <div class="col6">
                            <span class="mini">{{ b.etiqueta }}</span>
                            <span class="barra6"><span class="barra6-i" [style.width.%]="b.valor" [style.background]="b.color"></span></span>
                            <span class="pct">{{ b.valor | number: '1.0-0' }}%</span>
                          </div>
                        }
                      </div>
                    }
                    @if (s.observaciones) {
                      <div class="col4">
                        <span class="lbl">Observaciones</span>
                        <span class="obs">{{ s.observaciones }}</span>
                      </div>
                    }
                  </div>
                }
              </div>
            }
          </section>
        }
      </div>
    </div>
  `,
  styles: `
    :host { display: block; box-sizing: border-box; padding: 32px clamp(16px, 3vw, 40px); }
    .pagina { max-width: 1240px; margin: 0 auto; display: flex; flex-wrap: wrap; gap: 20px; align-items: flex-start; }
    .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
    .error { background: var(--na-error-bg); color: var(--na-error-fg); padding: 8px 12px; border-radius: 10px; }
    .lista { flex: 1 1 284px; min-width: 0; background: #fff; border: 1px solid #e1e6e4; border-radius: 16px; padding: 16px; display: flex; flex-direction: column; gap: 12px; }
    .lista-t { display: flex; justify-content: space-between; align-items: center; padding: 4px 4px 0; }
    .lista-t h2 { margin: 0; font-family: var(--na-fuente-titulo); font-size: 16px; }
    .mini { font-size: 12px; color: #56635f; }
    .mini13 { font-size: 13px; color: #56635f; margin: 0; }
    .buscar { display: flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 12px; border: 1px solid #d3dad7; border-radius: 10px; }
    .buscar input { border: none; outline: none; font: inherit; font-size: 14px; background: transparent; flex: 1; min-width: 0; min-height: 0; color: #17211f; }
    .pac { display: flex; gap: 12px; align-items: center; width: 100%; padding: 12px; border-radius: 12px; border: 1px solid #e1e6e4; background: #fff; font: inherit; color: #17211f; text-align: left; cursor: pointer; min-height: 0; }
    .pac.sel { border-color: #0f6b63; background: #f3f8f7; }
    .pac-av { width: 38px; height: 38px; border-radius: 50%; background: #e3f1ef; color: #0a4f49; display: inline-flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 600; flex-shrink: 0; }
    .pac.sel .pac-av { background: #0f6b63; color: #fff; }
    .pac-txt { display: flex; flex-direction: column; gap: 2px; min-width: 0; flex: 1; }
    .pac-n { font-size: 14px; font-weight: 600; }
    .pac-d { font-size: 12px; color: #56635f; }
    .nuevo { display: flex; align-items: center; justify-content: center; min-height: 44px; border-radius: 10px; border: 1px dashed #aeb8b4; background: #fff; font-size: 13px; font-weight: 600; color: #17211f; text-decoration: none; }
    .der { flex: 999 1 600px; min-width: 0; display: flex; flex-direction: column; gap: 20px; }
    .cab { background: #fff; border: 1px solid #e1e6e4; border-radius: 16px; padding: 24px; display: flex; flex-wrap: wrap; gap: 20px; align-items: center; justify-content: space-between; }
    .cab-i { display: flex; gap: 18px; align-items: center; flex-wrap: wrap; }
    .av { width: 64px; height: 64px; border-radius: 50%; background: #e3f1ef; color: #0a4f49; display: flex; align-items: center; justify-content: center; font-family: var(--na-fuente-titulo); font-size: 22px; font-weight: 700; }
    .cab-d { display: flex; flex-direction: column; gap: 6px; }
    .cab-n { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
    .cab-n h1 { margin: 0; font-family: var(--na-fuente-titulo); font-size: 26px; }
    .chip { padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 700; }
    .meta { display: flex; flex-wrap: wrap; gap: 6px 18px; font-size: 13px; color: #56635f; }
    .acc { display: flex; gap: 10px; flex-wrap: wrap; }
    .btn { display: inline-flex; align-items: center; min-height: 44px; padding: 0 16px; border-radius: 10px; border: 1px solid #d3dad7; background: #fff; color: #17211f; font-size: 14px; font-weight: 600; text-decoration: none; }
    .btn.primario { background: #0f6b63; border-color: #0f6b63; color: #fff; }
    .fila { display: flex; flex-wrap: wrap; gap: 20px; align-items: flex-start; }
    .card { background: #fff; border: 1px solid #e1e6e4; border-radius: 16px; padding: 20px; display: flex; flex-direction: column; gap: 14px; }
    .c422 { flex: 1 1 422px; min-width: 0; }
    .h2 { margin: 0; font-family: var(--na-fuente-titulo); font-size: 17px; }
    .fila-t { display: flex; justify-content: space-between; align-items: center; }
    .fila-t.envolver { flex-wrap: wrap; gap: 8px; }
    .lbl { font-size: 12px; font-weight: 600; color: #56635f; text-transform: uppercase; letter-spacing: .04em; }
    .col4 { display: flex; flex-direction: column; gap: 4px; }
    .col6 { display: flex; flex-direction: column; gap: 6px; }
    .col8 { display: flex; flex-direction: column; gap: 8px; }
    .col10 { display: flex; flex-direction: column; gap: 10px; }
    .diag { margin: 0; font-size: 15px; font-weight: 600; line-height: 1.45; }
    .tiles2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
    .tile { background: #f7f9f8; border-radius: 10px; padding: 12px 14px; display: flex; flex-direction: column; gap: 4px; }
    .tile-t { font-size: 12px; color: #56635f; }
    .tile-v { font-size: 14px; }
    .tile-v.sb { font-weight: 600; }
    .obj { display: flex; gap: 10px; align-items: flex-start; font-size: 14px; cursor: pointer; position: relative; }
    .caja { width: 20px; height: 20px; border-radius: 6px; flex-shrink: 0; display: inline-flex; align-items: center; justify-content: center; background: #fff; border: 1.5px solid #aeb8b4; color: #fff; font-size: 12px; font-weight: 700; }
    .caja.on { background: #0f6b63; border-color: #0f6b63; }
    .obj input:focus-visible + .caja { outline: 3px solid var(--na-verde); outline-offset: 2px; }
    .obj-t { line-height: 1.45; }
    .alertas { background: #fdf0e1; border-radius: 12px; padding: 14px 16px; display: flex; flex-direction: column; gap: 4px; }
    .alertas-t { font-size: 13px; font-weight: 600; color: #8a3b05; }
    .alertas-d { font-size: 14px; line-height: 1.5; color: #4a2306; }
    .scroll { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; font-size: 14px; }
    .th { padding: 10px 8px; font-weight: 600; border-bottom: 1px solid #e1e6e4; text-align: left; color: #56635f; font-size: 12px; text-transform: uppercase; letter-spacing: .04em; }
    .td { padding: 12px 8px; border-bottom: 1px solid #edf1ef; }
    .ref { font-size: 12px; color: #56635f; }
    .crit { display: flex; flex-wrap: wrap; gap: 6px; }
    .crit-i { padding: 5px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; background: #f1f4f2; color: #56635f; }
    .crit-i.cumple { background: #efe6f5; color: #5b3577; }
    .avance { display: flex; justify-content: space-between; font-size: 13px; }
    .barra8 { height: 8px; border-radius: 4px; background: #e8ecea; display: block; }
    .barra8-i { display: block; height: 8px; border-radius: 4px; background: #0f6b63; }
    .ses { border: 1px solid #e1e6e4; border-radius: 12px; overflow: hidden; }
    .ses.abierta { border-color: #bfdcd8; }
    .ses-b { width: 100%; min-height: 56px; display: flex; flex-wrap: wrap; gap: 8px 16px; align-items: center; padding: 12px 16px; border: none; background: #fff; font: inherit; color: #17211f; text-align: left; cursor: pointer; }
    .ses.abierta .ses-b { background: #f3f8f7; }
    .ses-n { font-weight: 600; font-size: 14px; width: 150px; }
    .ses-f { font-size: 13px; color: #56635f; width: 56px; }
    .pill { font-size: 12px; font-weight: 600; padding: 3px 8px; border-radius: 999px; background: #fff; border: 1px solid #d3dad7; }
    .ses-o { font-size: 13px; color: #2e3a37; flex: 1 1 200px; min-width: 0; }
    .ses-v { font-size: 13px; color: #0a4f49; font-weight: 600; }
    .ses-det { padding: 16px; display: flex; flex-direction: column; gap: 14px; border-top: 1px solid #e1e6e4; }
    .grid140 { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 10px; }
    .grid120 { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 10px; }
    .barra6 { height: 6px; border-radius: 3px; background: #e8ecea; display: block; }
    .barra6-i { display: block; height: 6px; border-radius: 3px; }
    .pct { font-size: 13px; font-weight: 600; }
    .obs { font-size: 14px; line-height: 1.5; }
    .volver { display: none; flex: 1 1 100%; align-items: center; min-height: 44px; font-size: 14px; font-weight: 600; text-decoration: none; }
    .ref-m { display: none; font-size: 12px; color: #56635f; }
    .espera { border-color: #f2c99a; background: #fffaf3; }
    .auto { display: flex; flex-direction: column; gap: 12px; max-width: 640px; }
    .auto-fila { display: flex; flex-wrap: wrap; gap: 12px; }
    .campo { display: flex; flex-direction: column; gap: 4px; font-size: 13px; font-weight: 600; }
    .auto-fila .campo { flex: 1 1 160px; }
    @media (max-width: 1100px) {
      /* sin espacio para la columna lateral: se navega desde la lista de pacientes */
      .lista { display: none; }
      .volver { display: inline-flex; }
      .der { flex-basis: 100%; }
    }
    @media (max-width: 768px) {
      :host { contain: inline-size; padding: 12px 16px 20px; }
      .pagina { gap: 8px; }
      .cab { padding: 16px; gap: 14px; }
      .cab-i { gap: 12px; flex-wrap: nowrap; align-items: flex-start; }
      .av { width: 52px; height: 52px; font-size: 18px; flex: none; }
      .cab-n h1 { font-size: 22px; overflow-wrap: anywhere; }
      .acc { width: 100%; }
      .acc .btn { flex: 1 1 calc(50% - 5px); justify-content: center; }
      .acc .btn.primario { flex-basis: 100%; order: -1; }
      .card { padding: 16px; }
      .c422 { flex-basis: 100%; }
      .obj { min-height: 44px; align-items: center; }
      .ses-b { padding: 12px; gap: 8px 10px; }
      .ses-n { width: auto; flex: 1 1 auto; }
      .ses-o { flex-basis: 100%; }
      .ses-v { margin-left: auto; }
    }
    @media (max-width: 640px) {
      .col-ref { display: none; }
      .ref-m { display: block; margin-top: 2px; }
      .td { padding: 10px 6px; }
      .th { padding: 8px 6px; }
      .td:nth-child(2), .td:nth-child(3) { white-space: nowrap; }
    }
    .campo input, .campo select, .campo textarea { font-weight: 400; font-size: 14px; padding: 8px 12px; border: 1px solid #d3dad7; border-radius: 10px; background: #fff; }
  `,
})
export class PacienteFichaPageComponent implements OnInit {
  /** Parámetro de ruta :id (withComponentInputBinding). */
  readonly id = input.required<string>();
  protected readonly store = inject(FichaStore);
  protected readonly lista = inject(PacientesStore);
  private readonly router = inject(Router);

  protected readonly busqueda = signal('');

  // Autorización médica (paciente en espera)
  protected readonly formAbierto = signal(false);
  protected readonly aMedico = signal('');
  protected readonly aObs = signal('');
  protected readonly aInicio = signal(new Date().toISOString().slice(0, 10));
  protected readonly aSesiones = signal(2);
  protected readonly aBloque = signal<BloqueAdicional>('Ninguno');
  protected readonly aBloqueDesc = signal('');
  protected readonly aObjetivos = signal('');

  protected async autorizar(ev: Event, pacienteId: string): Promise<void> {
    ev.preventDefault();
    const ok = await this.store.autorizar(pacienteId, {
      medicoAutoriza: this.aMedico(),
      observaciones: this.aObs().trim() || null,
      plan: {
        fechaInicio: this.aInicio(),
        sesionesPorSemana: this.aSesiones(),
        bloqueAdicional: this.aBloque(),
        bloqueAdicionalDescripcion: this.aBloque() === 'Otro' ? this.aBloqueDesc().trim() : null,
        objetivos: this.aObjetivos().split('\n').map((t) => t.trim()).filter(Boolean),
      },
    });
    if (ok) {
      this.formAbierto.set(false);
      void this.lista.cargar(1, 50);
    }
  }
  private readonly expandidas = signal<Set<number>>(new Set([0]));

  protected readonly filtrados = computed(() => {
    const q = this.busqueda().trim().toLowerCase();
    const todos = this.lista.pacientes();
    if (!q) return todos;
    return todos.filter(
      (p) => p.nombreCompleto.toLowerCase().includes(q) || (p.rut?.toString() ?? '').toLowerCase().includes(q),
    );
  });

  ngOnInit(): void {
    void this.store.cargar(this.id());
    void this.lista.cargar(1, 50);
  }

  protected abrir(id: string): void {
    if (id === this.id()) return;
    void this.router.navigate(['/pacientes', id]);
  }

  protected iniciales(nombre: string): string {
    const p = nombre.split(/\s+/).filter(Boolean);
    return ((p[0]?.[0] ?? '') + (p[1]?.[0] ?? '')).toUpperCase();
  }

  protected estado(e: string): string {
    const t = e.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();
    return t.charAt(0).toUpperCase() + t.slice(1);
  }

  protected letra(programa: string): string {
    return (programa.trim()[0] ?? '').toLowerCase();
  }

  protected ayuda(v: string): string {
    return ({ Baston: 'Bastón', SillaRuedas: 'Silla de ruedas' } as Record<string, string>)[v] ?? v;
  }

  protected tramo(v: string): string {
    return ({ MenosDe10: 'Menos de 10 min', De10a30: '10 a 30 min', De30a45: '30 a 45 min', MasDe45: 'Más de 45 min' } as Record<string, string>)[v] ?? v;
  }

  protected vigilar(f: PacienteFicha): string {
    const x: string[] = [];
    if (f.usaHipotensores) x.push('Hipotensores');
    if (f.usaPsicofarmacos) x.push('Psicofármacos');
    if (f.usaHipoglucemiantes) x.push('Hipoglucemiantes');
    return x.length ? x.join(', ') : 'Ninguno';
  }

  protected abierta(i: number): boolean {
    return this.expandidas().has(i);
  }

  protected alternarSesion(i: number): void {
    this.expandidas.update((s) => {
      const n = new Set(s);
      if (n.has(i)) n.delete(i);
      else n.add(i);
      return n;
    });
  }

  protected alternar(objetivoId: string, e: Event): void {
    void this.store.alternarObjetivo(objetivoId, (e.target as HTMLInputElement).checked);
  }

  protected bloques(logro: Record<string, number>, componenteE: boolean) {
    return BLOQUES.filter((b) => (b.clave !== 'Equilibrio' || componenteE || logro[b.clave] !== undefined) && logro[b.clave] !== undefined).map(
      (b) => ({ etiqueta: b.etiqueta, color: b.color, valor: logro[b.clave] }),
    );
  }

  protected filas(f: PacienteFicha): FilaEval[] {
    const i = f.evaluacionInicial;
    const a = f.evaluacionActual;
    if (!i && !a) return [];
    const num = (v: number | null | undefined, sufijo = '', dec?: number): string =>
      v === null || v === undefined ? '—' : (dec !== undefined ? v.toFixed(dec).replace('.', ',') : String(v)) + sufijo;
    const color = (ini: number | null | undefined, act: number | null | undefined, mejorSube: boolean): string => {
      if (ini === null || ini === undefined || act === null || act === undefined || ini === act) return NEUTRO;
      return (act > ini) === mejorSube ? VERDE : NARANJA;
    };
    const g = (k: keyof EvaluacionResumen) => [i?.[k] as number | null | undefined, a?.[k] as number | null | undefined] as const;
    const fila = (prueba: string, k: keyof EvaluacionResumen, suf: string, ref: string, sube: boolean, dec?: number): FilaEval => {
      const [vi, va] = g(k);
      return { prueba, inicial: num(vi, suf, dec), actual: num(va, suf, dec), ref, color: color(vi, va, sube) };
    };
    const filas: FilaEval[] = [
      fila('SPPB total', 'sppbTotal', ' / 12', 'B: 4–6 · C: 7–9', true),
      fila('· Equilibrio', 'equilibrio', '', 'máx. 4', true),
      fila('· Marcha 4 m', 'marcha4m', '', 'máx. 4', true),
      fila('· Levantarse de la silla', 'levantarseSilla', '', 'máx. 4', true),
      fila('Velocidad marcha 6 m', 'velocidadMarchaMs', ' m/s', '< 0,8 riesgo de caídas', true, 2),
      fila('Timed Up and Go', 'tugSegundos', ' s', '> 20 s alto riesgo', false, 1),
      fila('Sit to Stand 30 s', 'sitToStand30s', ' reps', '', true),
    ];
    const vm = filas[4];
    if (a?.velocidadMarchaMs !== null && a?.velocidadMarchaMs !== undefined && a.velocidadMarchaMs < 0.8) vm.color = NARANJA;
    return filas;
  }
}
