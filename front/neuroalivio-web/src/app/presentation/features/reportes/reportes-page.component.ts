import { ChangeDetectionStrategy, Component, OnInit, computed, inject } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { ReportesStore } from '@application/state';
import { PeriodoReporte } from '@domain/index';

// Geometría de los gráficos (idéntica al mockup: viewBox 480×210, área 44–464 × 20–170).
const X0 = 44;
const X1 = 464;
const Y0 = 170;
const Y1 = 20;
const PX0 = 64;
const PX1 = 444;

interface Tick { y: number; txt: string }
interface Punto { cx: number; cy: number; txt: string; eje: string }

const centros = (n: number): number[] =>
  n === 1 ? [(PX0 + PX1) / 2] : Array.from({ length: n }, (_, i) => PX0 + (i * (PX1 - PX0)) / (n - 1));

@Component({
  selector: 'app-reportes-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecimalPipe, DatePipe],
  template: `
    <div class="pagina">
      <header class="cab">
        <div class="cab-txt">
          <h1>Reportes de avance</h1>
          <span class="sub">Se generan solos con cada sesión registrada. Actualizado hoy, {{ hoy | date: 'd MMM' }}.</span>
        </div>
        <div role="radiogroup" aria-label="Período" class="periodo">
          <button type="button" role="radio" [attr.aria-checked]="store.periodo() === 'mes'" class="pill" [class.on]="store.periodo() === 'mes'" (click)="cambiarPeriodo('mes')">Último mes</button>
          <button type="button" role="radio" [attr.aria-checked]="store.periodo() === 'todo'" class="pill" [class.on]="store.periodo() === 'todo'" (click)="cambiarPeriodo('todo')">Todo el programa</button>
        </div>
      </header>

      @if (store.cargando() && store.cohorte().length === 0) { <p>Cargando…</p> }
      @if (store.error(); as e) { <p class="error" role="alert">{{ e }}</p> }

      <section class="card" aria-labelledby="coh-h">
        <div class="fila-t">
          <h2 id="coh-h" class="h2">Todos los pacientes</h2>
          <span class="hint">Selecciona un paciente para ver su reporte</span>
        </div>
        @if (store.cohorte().length === 0 && !store.cargando()) { <p class="hint">Sin pacientes en programa.</p> }
        <div class="scroll">
          <table class="t-coh">
            <thead><tr><th class="th">Paciente</th><th class="th">Programa</th><th class="th">Semana</th><th class="th">Asistencia</th><th class="th">Adherencia</th><th class="th">SPPB</th><th class="th">TUG</th><th class="th">Estado</th></tr></thead>
            <tbody>
              @for (f of store.cohorte(); track f.pacienteId) {
                <tr [class.sel]="store.reporte()?.pacienteId === f.pacienteId">
                  <td class="td" data-l="Paciente"><button type="button" class="lnk" [attr.aria-pressed]="store.reporte()?.pacienteId === f.pacienteId" (click)="store.abrirPaciente(f.pacienteId)">{{ f.nombre }}</button></td>
                  <td class="td" data-l="Programa"><span class="prog" [class]="'prog ' + claseProg(f.programa)">{{ f.programa }}</span></td>
                  <td class="td" data-l="Semana">{{ f.semana }} de {{ duracion(f.pacienteId) }}</td>
                  <td class="td" data-l="Asistencia">{{ f.sesionesRealizadas }} / {{ f.sesionesProgramadas }}</td>
                  <td class="td fuerte" data-l="Adherencia">{{ f.adherencia === null ? '—' : (f.adherencia * 100 | number: '1.0-0') + '%' }}</td>
                  <td class="td" data-l="SPPB">{{ f.sppbInicial ?? '—' }} → {{ f.sppbActual ?? '—' }}</td>
                  <td class="td" data-l="TUG">
                    @if (f.tugInicial !== null && f.tugActual !== null) {
                      {{ f.tugInicial | number: '1.1-1' }} → {{ f.tugActual | number: '1.1-1' }} s
                    } @else { — }
                  </td>
                  <td class="td" data-l="Estado"><span class="est" [class.ok]="f.estado !== 'Vigilar'">{{ f.estado }}</span></td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </section>

      @if (store.reporte(); as r) {
        <section aria-labelledby="pr-h" class="reporte">
          <div class="fila-pac">
            <div class="pac-t">
              <h2 id="pr-h">{{ r.nombre }}</h2>
              <span class="sub">{{ r.edad }} años · Programa {{ r.programa }}{{ r.componenteE ? ' + E' : '' }} · Semana {{ r.semana }} de {{ r.duracionCiclo }}{{ r.diagnostico ? ' · ' + r.diagnostico : '' }}</span>
            </div>
            <div class="botones">
              <button type="button" class="btn" disabled title="Aún no disponible">Enviar a médico tratante</button>
              <button type="button" class="btn prim" (click)="imprimir()">Exportar PDF</button>
            </div>
          </div>

          <div class="kpis">
            <div class="kpi">
              <span class="kpi-t">SPPB</span>
              <span class="kpi-n">{{ r.sppb.inicial ?? '—' }} → {{ r.sppb.actual ?? '—' }}</span>
              @if (deltaSppb(); as d) { <span class="kpi-s" [class]="'kpi-s ' + d.tono">{{ d.txt }}</span> }
            </div>
            <div class="kpi">
              <span class="kpi-t">Timed Up and Go</span>
              <span class="kpi-n">{{ tugActual() === null ? '—' : (tugActual() | number: '1.1-1') + ' s' }}</span>
              @if (deltaTug(); as d) { <span class="kpi-s" [class]="'kpi-s ' + d.tono">{{ d.txt }}</span> }
            </div>
            <div class="kpi">
              <span class="kpi-t">Velocidad de marcha</span>
              <span class="kpi-n">{{ r.velocidadMarchaMs.actual === null ? '—' : (r.velocidadMarchaMs.actual | number: '1.2-2') + ' m/s' }}</span>
              @if (r.velocidadMarchaMs.actual !== null) {
                @if (r.velocidadMarchaMs.actual < r.umbralVelocidadMarcha) {
                  <span class="kpi-s naranja">Bajo {{ r.umbralVelocidadMarcha | number: '1.0-2' }}: riesgo de caídas</span>
                } @else {
                  <span class="kpi-s verde">Sobre {{ r.umbralVelocidadMarcha | number: '1.0-2' }} m/s</span>
                }
              }
            </div>
            <div class="kpi">
              <span class="kpi-t">Adherencia</span>
              <span class="kpi-n">{{ adherencia() === null ? '—' : (adherencia()! * 100 | number: '1.0-0') + '%' }}</span>
              @if (adherencia() !== null) {
                <span class="kpi-s" [class]="'kpi-s ' + (adherencia()! >= r.metaAdherencia ? 'verde' : 'naranja')">{{ adherencia()! >= r.metaAdherencia ? 'Sobre' : 'Bajo' }} la meta de {{ r.metaAdherencia * 100 | number: '1.0-0' }}%</span>
              }
            </div>
            <div class="kpi">
              <span class="kpi-t">Asistencia</span>
              <span class="kpi-n">{{ r.sesionesRealizadas }} / {{ r.sesionesProgramadas }}</span>
              <span class="kpi-s">Sesiones supervisadas</span>
            </div>
          </div>

          @if (store.resumen(); as s) {
            <section class="card resumen" aria-labelledby="sum-h">
              <h3 id="sum-h" class="h2 h15">Resumen automático</h3>
              <p class="txt-res">{{ s.texto }}</p>
              <div class="recs">
                @for (x of s.recomendaciones; track $index) {
                  <div class="rec">
                    <span class="punto" [style.background]="coloresRec[$index % coloresRec.length]"></span>
                    <span>{{ x }}</span>
                  </div>
                }
              </div>
            </section>
          }

          <div class="graficos">
            <figure class="card fig">
              <figcaption class="cap">
                <span class="h2 h15">Timed Up and Go por evaluación</span>
                <span class="hint">Menos es mejor. La línea punteada marca {{ r.umbralTug }} s (alto riesgo de caídas).</span>
              </figcaption>
              @if (tugPts().length) {
                <svg viewBox="0 0 480 210" width="100%" role="img" aria-label="Evolución del TUG">
                  @for (t of tugTicks(); track t.txt) {
                    <line [attr.x1]="X0" [attr.y1]="t.y" [attr.x2]="X1" [attr.y2]="t.y" stroke="#EDF1EF"></line>
                    <text class="ax" [attr.x]="X0 - 8" [attr.y]="t.y + 4" text-anchor="end">{{ t.txt }}</text>
                  }
                  <line [attr.x1]="X0" [attr.y1]="tugUmbralY()" [attr.x2]="X1" [attr.y2]="tugUmbralY()" stroke="#C2410C" stroke-dasharray="5 4" stroke-width="1.5"></line>
                  <text [attr.x]="X1 - 2" [attr.y]="tugUmbralY() - 5" font-size="11" fill="#9A3412" text-anchor="end">{{ r.umbralTug }} s</text>
                  <polyline [attr.points]="tugLinea()" fill="none" stroke="#0F6B63" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"></polyline>
                  @for (p of tugPts(); track $index) {
                    <circle [attr.cx]="p.cx" [attr.cy]="p.cy" r="5" fill="#FFFFFF" stroke="#0F6B63" stroke-width="2.5"></circle>
                    <text [attr.x]="p.cx" [attr.y]="p.cy - 10" font-size="11" font-weight="600" fill="#17211F" text-anchor="middle">{{ p.txt }}</text>
                    <text class="ax" [attr.x]="p.cx" y="198" text-anchor="middle">{{ p.eje }}</text>
                  }
                </svg>
              } @else { <p class="hint">Sin datos.</p> }
            </figure>

            <figure class="card fig">
              <figcaption class="cap">
                <span class="h2 h15">Adherencia semanal</span>
                <span class="hint">% de ejercicios logrados. Meta: {{ r.metaAdherencia * 100 | number: '1.0-0' }}% (línea punteada).</span>
              </figcaption>
              @if (barras().length) {
                <svg viewBox="0 0 480 210" width="100%" role="img" aria-label="Adherencia semanal">
                  @for (t of ticksPct; track t.txt) {
                    <line [attr.x1]="X0" [attr.y1]="t.y" [attr.x2]="X1" [attr.y2]="t.y" stroke="#EDF1EF"></line>
                    <text class="ax" [attr.x]="X0 - 8" [attr.y]="t.y + 4" text-anchor="end">{{ t.txt }}</text>
                  }
                  @for (b of barras(); track $index) {
                    <rect [attr.x]="b.x" [attr.y]="b.y" [attr.width]="b.w" [attr.height]="b.h" rx="4" [attr.fill]="b.color"></rect>
                    <text [attr.x]="b.cx" [attr.y]="b.y - 6" font-size="11" font-weight="600" fill="#17211F" text-anchor="middle">{{ b.txt }}</text>
                    <text class="ax" [attr.x]="b.cx" y="198" text-anchor="middle">{{ b.eje }}</text>
                  }
                  <line [attr.x1]="X0" [attr.y1]="metaY()" [attr.x2]="X1" [attr.y2]="metaY()" stroke="#17211F" stroke-dasharray="5 4" stroke-width="1" opacity="0.5"></line>
                </svg>
              } @else { <p class="hint">Sin datos.</p> }
            </figure>

            <figure class="card fig">
              <figcaption class="cap">
                <span class="h2 h15">Dolor al llegar a cada sesión (EVA)</span>
                <span class="hint">0 a 10. Debe mantenerse ≤ 3 al ejercitar. Eje inferior: número de sesión.</span>
              </figcaption>
              @if (evaPts().length) {
                <svg viewBox="0 0 480 210" width="100%" role="img" aria-label="Dolor por sesión">
                  @for (t of ticksEva; track t.txt) {
                    <line [attr.x1]="X0" [attr.y1]="t.y" [attr.x2]="X1" [attr.y2]="t.y" stroke="#EDF1EF"></line>
                    <text class="ax" [attr.x]="X0 - 8" [attr.y]="t.y + 4" text-anchor="end">{{ t.txt }}</text>
                  }
                  <polyline [attr.points]="evaLinea()" fill="none" stroke="#C2410C" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"></polyline>
                  @for (p of evaPts(); track $index) {
                    <circle [attr.cx]="p.cx" [attr.cy]="p.cy" r="4.5" fill="#FFFFFF" stroke="#C2410C" stroke-width="2.5"></circle>
                    <text class="ax" [attr.x]="p.cx" y="198" text-anchor="middle">{{ p.eje }}</text>
                  }
                </svg>
              } @else { <p class="hint">Sin datos.</p> }
            </figure>

            <section class="card" aria-labelledby="bl-h">
              <div class="cap">
                <h3 id="bl-h" class="h2 h15">Logro promedio por bloque</h3>
                <span class="hint">Muestra qué componente del programa cuesta más.</span>
              </div>
              @for (b of r.logroPorBloque; track b.bloque) {
                <div class="bloque">
                  <div class="bloque-t"><span>{{ b.bloque }}</span><span class="fuerte">{{ b.logro * 100 | number: '1.0-0' }}%</span></div>
                  <span class="pista"><span class="relleno" [style.width.%]="b.logro * 100" [style.background]="colorBloque(b.bloque, b.logro)"></span></span>
                </div>
              }
              @if (r.logroPorBloque.length === 0) { <p class="hint">Sin sesiones en el período.</p> }
            </section>
          </div>

          <section class="card" aria-labelledby="ev-h">
            <h3 id="ev-h" class="h2 h15">Evaluación funcional: inicial vs. última</h3>
            <div class="scroll">
              <table class="t-ev">
                <thead><tr><th class="th">Prueba</th><th class="th">Inicial</th><th class="th">Última</th><th class="th">Cambio</th><th class="th">Interpretación</th></tr></thead>
                <tbody>
                  <tr>
                    <td class="td fuerte" data-l="Prueba">SPPB</td>
                    <td class="td gris" data-l="Inicial">{{ r.sppb.inicial === null ? '—' : r.sppb.inicial + ' / 12' }}</td>
                    <td class="td fuerte" data-l="Última">{{ r.sppb.actual === null ? '—' : r.sppb.actual + ' / 12' }}</td>
                    <td class="td fuerte" [class]="'td fuerte ' + (deltaSppb()?.tono ?? '')" data-l="Cambio">{{ deltaSppb()?.txt ?? '—' }}</td>
                    <td class="td interp" data-l="Interpretación">{{ interpSppb() }}</td>
                  </tr>
                  <tr>
                    <td class="td fuerte" data-l="Prueba">Timed Up and Go</td>
                    <td class="td gris" data-l="Inicial">{{ tugInicial() === null ? '—' : (tugInicial() | number: '1.1-1') + ' s' }}</td>
                    <td class="td fuerte" data-l="Última">{{ tugActual() === null ? '—' : (tugActual() | number: '1.1-1') + ' s' }}</td>
                    <td class="td fuerte" [class]="'td fuerte ' + (deltaTug()?.tono ?? '')" data-l="Cambio">{{ deltaTug()?.corto ?? '—' }}</td>
                    <td class="td interp" data-l="Interpretación">{{ interpTug() }}</td>
                  </tr>
                  <tr>
                    <td class="td fuerte" data-l="Prueba">Velocidad de marcha 6 m</td>
                    <td class="td gris" data-l="Inicial">{{ r.velocidadMarchaMs.inicial === null ? '—' : (r.velocidadMarchaMs.inicial | number: '1.2-2') + ' m/s' }}</td>
                    <td class="td fuerte" data-l="Última">{{ r.velocidadMarchaMs.actual === null ? '—' : (r.velocidadMarchaMs.actual | number: '1.2-2') + ' m/s' }}</td>
                    <td class="td fuerte" [class]="'td fuerte ' + (deltaVel()?.tono ?? '')" data-l="Cambio">{{ deltaVel()?.txt ?? '—' }}</td>
                    <td class="td interp" data-l="Interpretación">Predice problemas de movilidad y caídas</td>
                  </tr>
                  <tr>
                    <td class="td fuerte" data-l="Prueba">Sit to Stand 30 s</td>
                    <td class="td gris" data-l="Inicial">{{ r.sitToStand.inicial === null ? '—' : r.sitToStand.inicial + ' reps' }}</td>
                    <td class="td fuerte" data-l="Última">{{ r.sitToStand.actual === null ? '—' : r.sitToStand.actual + ' reps' }}</td>
                    <td class="td fuerte" [class]="'td fuerte ' + (deltaSts()?.tono ?? '')" data-l="Cambio">{{ deltaSts()?.txt ?? '—' }}</td>
                    <td class="td interp" data-l="Interpretación">Fuerza de extremidad inferior</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </section>
      }
    </div>
  `,
  styles: `
    :host { display: block; box-sizing: border-box; padding: 32px clamp(16px, 3vw, 40px); }
    .pagina { max-width: 1180px; margin: 0 auto; display: flex; flex-direction: column; gap: 22px; }
    .cab { display: flex; flex-wrap: wrap; gap: 16px; justify-content: space-between; align-items: flex-end; }
    .cab-txt { display: flex; flex-direction: column; gap: 4px; }
    h1 { margin: 0; font-family: var(--na-fuente-titulo); font-size: 28px; }
    .sub { font-size: 14px; color: #56635f; }
    .periodo { display: flex; gap: 6px; flex-wrap: wrap; }
    .pill { min-height: 40px; padding: 0 14px; border-radius: 999px; border: 1px solid #aeb8b4; background: #fff; color: #17211f; font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; }
    .pill.on { border-color: #0f6b63; background: #0f6b63; color: #fff; }
    .error { background: var(--na-error-bg); color: var(--na-error-fg); padding: 8px 12px; border-radius: 10px; margin: 0; }
    .card { background: #fff; border: 1px solid #e1e6e4; border-radius: 16px; padding: 22px; display: flex; flex-direction: column; gap: 14px; }
    .h2 { margin: 0; font-family: var(--na-fuente-titulo); font-size: 17px; }
    .h15 { font-size: 15px; }
    .hint { font-size: 12px; color: #56635f; line-height: 1.4; margin: 0; }
    .fila-t { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; }
    .scroll { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; font-size: 14px; }
    .t-coh { min-width: 760px; }
    .t-ev { min-width: 560px; }
    .th { padding: 10px 8px; font-weight: 600; border-bottom: 1px solid #e1e6e4; text-align: left; color: #56635f; font-size: 12px; text-transform: uppercase; letter-spacing: .04em; }
    .td { padding: 10px 8px; border-bottom: 1px solid #edf1ef; }
    tr.sel { background: #f3f8f7; }
    .fuerte { font-weight: 600; }
    .gris { color: #56635f; }
    .interp { font-size: 13px; color: #2e3a37; }
    .verde { color: #166534; }
    .naranja { color: #9a3412; }
    .lnk { border: none; background: transparent; padding: 0; font: inherit; font-weight: 600; color: #0a4f49; cursor: pointer; text-decoration: underline; text-underline-offset: 3px; min-height: 32px; }
    .prog { padding: 3px 9px; border-radius: 999px; font-size: 12px; font-weight: 700; background: #e8ecea; color: #2e3a37; }
    .prog.a { background: #fbe3ec; color: #8c1f47; }
    .prog.b { background: #fdf3c4; color: #6b5300; }
    .prog.c { background: #eef4cf; color: #4a5410; }
    .prog.d { background: #ddf1fa; color: #0b5672; }
    .est { padding: 3px 9px; border-radius: 999px; font-size: 12px; font-weight: 600; background: #fdf0e1; color: #8a3b05; }
    .est.ok { background: #dcfce7; color: #166534; }
    .reporte { display: flex; flex-direction: column; gap: 20px; }
    .fila-pac { display: flex; flex-wrap: wrap; gap: 12px; justify-content: space-between; align-items: center; }
    .pac-t { display: flex; flex-direction: column; gap: 4px; }
    .pac-t h2 { margin: 0; font-family: var(--na-fuente-titulo); font-size: 22px; }
    .botones { display: flex; gap: 10px; flex-wrap: wrap; }
    .btn { min-height: 44px; padding: 0 16px; border-radius: 10px; border: 1px solid #d3dad7; background: #fff; color: #17211f; font: inherit; font-size: 14px; font-weight: 600; cursor: pointer; }
    .btn:disabled { opacity: .6; cursor: not-allowed; }
    .btn.prim { border: none; background: #0f6b63; color: #fff; }
    .kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 14px; }
    .kpi { background: #fff; border: 1px solid #e1e6e4; border-radius: 14px; padding: 16px 18px; display: flex; flex-direction: column; gap: 4px; }
    .kpi-t { font-size: 13px; color: #56635f; }
    .kpi-n { font-family: var(--na-fuente-titulo); font-size: 26px; font-weight: 700; }
    .kpi-s { font-size: 12px; font-weight: 600; color: #56635f; }
    .kpi-s.verde { color: #166534; }
    .kpi-s.naranja { color: #9a3412; }
    .resumen { background: #f3f8f7; border-color: #bfdcd8; }
    .txt-res { margin: 0; font-size: 15px; line-height: 1.6; }
    .recs { display: flex; flex-direction: column; gap: 8px; }
    .rec { display: flex; gap: 10px; align-items: flex-start; font-size: 14px; line-height: 1.45; }
    .punto { width: 8px; height: 8px; border-radius: 50%; margin-top: 7px; flex-shrink: 0; }
    .graficos { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 440px), 1fr)); gap: 20px; }
    .fig { margin: 0; }
    .cap { display: flex; flex-direction: column; gap: 2px; }
    .ax { font-size: 11px; fill: #56635f; }
    .bloque { display: flex; flex-direction: column; gap: 6px; }
    .bloque-t { display: flex; justify-content: space-between; font-size: 14px; }
    .pista { height: 10px; border-radius: 5px; background: #e8ecea; display: block; }
    .relleno { display: block; height: 10px; border-radius: 5px; }
    .fig svg { display: block; width: 100%; height: auto; }
    :host { min-width: 0; }
    .card, .reporte, .graficos, .fig { min-width: 0; }

    /* Tablet: dos gráficos por fila cuando caben */
    @media (max-width: 1024px) {
      .graficos { grid-template-columns: repeat(auto-fit, minmax(min(100%, 330px), 1fr)); }
    }

    /* Teléfono */
    @media (max-width: 640px) {
      :host { padding: 20px 16px; }
      .pagina { gap: 18px; }
      h1 { font-size: 24px; }
      .periodo { width: 100%; }
      .pill { flex: 1 1 auto; min-height: 44px; }
      .card { padding: 16px; }
      .botones { width: 100%; }
      .botones .btn { flex: 1 1 100%; }
      .kpis { grid-template-columns: 1fr 1fr; gap: 10px; }
      .kpi { padding: 14px; }
      .kpi:last-child:nth-child(odd) { grid-column: 1 / -1; }
      .kpi-n { font-size: 22px; }
      .graficos { gap: 14px; }
      .fig svg text { font-size: 14px; }
      .scroll { overflow-x: visible; }

      /* Tablas como tarjetas apiladas */
      .t-coh, .t-ev { min-width: 0; }
      .t-coh thead, .t-ev thead { display: none; }
      .t-coh, .t-coh tbody, .t-ev, .t-ev tbody { display: block; }
      .t-coh tr, .t-ev tr { border: 1px solid #e1e6e4; border-radius: 12px; padding: 12px 14px; margin-bottom: 10px; }
      .t-coh tr.sel { border-color: #0f6b63; }
      .t-coh tr { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 12px; }
      .t-coh td { display: block; border: 0; padding: 0; min-width: 0; }
      .t-coh td:first-child { grid-column: 1 / -1; }
      .t-coh td:not(:first-child)::before { content: attr(data-l); display: block; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: .04em; color: #56635f; margin-bottom: 2px; }
      .lnk { min-height: 44px; font-size: 16px; text-align: left; }
      .t-ev tr { display: flex; flex-direction: column; gap: 6px; }
      .t-ev td { display: flex; justify-content: space-between; gap: 12px; border: 0; padding: 0; }
      .t-ev td::before { content: attr(data-l); color: #56635f; font-weight: 400; font-size: 13px; flex: none; }
      .t-ev td:first-child { font-size: 15px; padding-bottom: 4px; border-bottom: 1px solid #edf1ef; }
      .t-ev td:first-child::before { content: none; }
      .t-ev td.interp { flex-direction: column; gap: 2px; }
    }
  `,
})
export class ReportesPageComponent implements OnInit {
  protected readonly store = inject(ReportesStore);
  protected readonly X0 = X0;
  protected readonly X1 = X1;
  protected readonly hoy = new Date();
  protected readonly coloresRec = ['#0F6B63', '#7A4E9A', '#C2410C'];
  protected readonly ticksPct: Tick[] = [0, 0.5, 1].map((v) => ({ y: Y0 - v * (Y0 - Y1), txt: `${v * 100}%` }));
  protected readonly ticksEva: Tick[] = [0, 5, 10].map((v) => ({ y: Y0 - (v / 10) * (Y0 - Y1), txt: `${v}` }));
  private lastId = '';

  protected readonly tugLista = computed(() => this.store.reporte()?.tug ?? []);
  protected readonly tugInicial = computed(() => this.tugLista()[0]?.segundos ?? null);
  protected readonly tugActual = computed(() => this.tugLista().at(-1)?.segundos ?? null);

  protected readonly adherencia = computed(() => {
    const s = this.store.reporte()?.adherenciaSemanal ?? [];
    return s.length ? s.reduce((a, x) => a + x.logro, 0) / s.length : null;
  });

  private static fmt(n: number, dec: number, signo = true): string {
    const t = Math.abs(n).toFixed(dec).replace('.', ',');
    return (signo ? (n > 0 ? '+' : n < 0 ? '−' : '') : '') + t;
  }

  protected readonly deltaSppb = computed(() => {
    const p = this.store.reporte()?.sppb;
    if (!p || p.inicial === null || p.actual === null) return null;
    const d = p.actual - p.inicial;
    return { txt: `${ReportesPageComponent.fmt(d, 0)} pts`, tono: d > 0 ? 'verde' : d < 0 ? 'naranja' : '' };
  });
  protected readonly deltaTug = computed(() => {
    const i = this.tugInicial();
    const a = this.tugActual();
    if (i === null || a === null || this.tugLista().length < 2) return null;
    const d = a - i;
    const t = ReportesPageComponent.fmt(d, 1);
    return { txt: `${t} s desde el inicio`, corto: `${t} s`, tono: d < 0 ? 'verde' : d > 0 ? 'naranja' : '' };
  });
  protected readonly deltaVel = computed(() => {
    const p = this.store.reporte()?.velocidadMarchaMs;
    if (!p || p.inicial === null || p.actual === null) return null;
    const d = p.actual - p.inicial;
    return { txt: `${ReportesPageComponent.fmt(d, 2)} m/s`, tono: d > 0 ? 'verde' : d < 0 ? 'naranja' : '' };
  });
  protected readonly deltaSts = computed(() => {
    const p = this.store.reporte()?.sitToStand;
    if (!p || p.inicial === null || p.actual === null) return null;
    const d = p.actual - p.inicial;
    return { txt: `${ReportesPageComponent.fmt(d, 0)} reps`, tono: d > 0 ? 'verde' : d < 0 ? 'naranja' : '' };
  });

  protected readonly interpSppb = computed(() => {
    const a = this.store.reporte()?.sppb.actual;
    if (a === null || a === undefined) return '—';
    return a <= 3 ? 'Limitación grave' : a <= 6 ? 'Limitación moderada' : a <= 9 ? 'Limitación leve' : 'Limitación mínima';
  });
  protected readonly interpTug = computed(() => {
    const r = this.store.reporte();
    const a = this.tugActual();
    if (!r || a === null) return '—';
    return a > r.umbralTug ? `Sobre ${r.umbralTug} s: alto riesgo de caídas` : `Bajo ${r.umbralTug} s: sin alto riesgo de caídas`;
  });

  // ---- gráficos ----
  private static y(v: number, max: number): number {
    return Y0 - (Math.min(Math.max(v, 0), max) / max) * (Y0 - Y1);
  }
  private static etiquetas(n: number, i: number, txt: string): string {
    return n <= 12 || i % Math.ceil(n / 12) === 0 || i === n - 1 ? txt : '';
  }

  protected readonly tugTope = computed(() => {
    const r = this.store.reporte();
    const max = Math.max(30, r?.umbralTug ?? 0, ...this.tugLista().map((t) => t.segundos));
    return Math.ceil(max / 10) * 10;
  });
  protected readonly tugTicks = computed<Tick[]>(() => {
    const top = this.tugTope();
    const pasos = top / 10;
    return Array.from({ length: pasos + 1 }, (_, i) => ({ y: ReportesPageComponent.y(i * 10, top), txt: `${i * 10}` }));
  });
  protected readonly tugUmbralY = computed(() => ReportesPageComponent.y(this.store.reporte()?.umbralTug ?? 0, this.tugTope()));
  protected readonly tugPts = computed<Punto[]>(() => {
    const l = this.tugLista();
    const cs = centros(l.length);
    return l.map((t, i) => ({
      cx: cs[i],
      cy: ReportesPageComponent.y(t.segundos, this.tugTope()),
      txt: ReportesPageComponent.fmt(t.segundos, 1, false),
      eje: ReportesPageComponent.etiquetas(l.length, i, `E${i + 1}`),
    }));
  });
  protected readonly tugLinea = computed(() => this.tugPts().map((p) => `${p.cx},${p.cy}`).join(' '));

  protected readonly metaY = computed(() => ReportesPageComponent.y(this.store.reporte()?.metaAdherencia ?? 0, 1));
  protected readonly barras = computed(() => {
    const r = this.store.reporte();
    const s = r?.adherenciaSemanal ?? [];
    const cs = centros(s.length);
    const paso = s.length > 1 ? (PX1 - PX0) / (s.length - 1) : 200;
    const w = Math.min(56, paso * 0.44);
    return s.map((p, i) => {
      const y = ReportesPageComponent.y(p.logro, 1);
      return {
        cx: cs[i], x: cs[i] - w / 2, w, y, h: Y0 - y,
        color: p.logro >= (r?.metaAdherencia ?? 0) ? '#0F6B63' : '#E0A266',
        txt: `${Math.round(p.logro * 100)}%`,
        eje: ReportesPageComponent.etiquetas(s.length, i, `S${p.semana}`),
      };
    });
  });

  protected readonly evaPts = computed<Punto[]>(() => {
    const l = this.store.reporte()?.evaPorSesion ?? [];
    const cs = centros(l.length);
    return l.map((p, i) => ({
      cx: cs[i], cy: ReportesPageComponent.y(p.eva, 10), txt: `${p.eva}`,
      eje: ReportesPageComponent.etiquetas(l.length, i, `${p.numeroSesion}`),
    }));
  });
  protected readonly evaLinea = computed(() => this.evaPts().map((p) => `${p.cx},${p.cy}`).join(' '));

  protected colorBloque(bloque: string, logro: number): string {
    const b = bloque.toLowerCase();
    if (b.includes('equilibrio')) return '#7A4E9A';
    if (b.includes('flexib')) return '#6F7FC0';
    return logro >= 0.8 ? '#0F6B63' : logro >= 0.7 ? '#E8A400' : '#E25C5C';
  }

  protected claseProg(programa: string): string {
    return (programa.trim()[0] ?? '').toLowerCase();
  }

  protected duracion(id: string): number {
    const r = this.store.reporte();
    return r && r.pacienteId === id ? r.duracionCiclo : 12;
  }

  protected imprimir(): void {
    window.print();
  }

  async ngOnInit(): Promise<void> {
    await this.store.cargarCohorte();
    const primero = this.store.cohorte()[0];
    if (primero && !this.store.reporte()) {
      this.lastId = primero.pacienteId;
      await this.store.abrirPaciente(primero.pacienteId, 'todo');
    }
  }

  protected cambiarPeriodo(p: PeriodoReporte): void {
    const id = this.store.reporte()?.pacienteId ?? this.lastId;
    if (id) {
      this.lastId = id;
      void this.store.abrirPaciente(id, p);
    }
  }
}
