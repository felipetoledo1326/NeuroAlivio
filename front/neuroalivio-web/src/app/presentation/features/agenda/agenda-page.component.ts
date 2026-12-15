import { ChangeDetectionStrategy, Component, HostListener, OnInit, computed, effect, inject, signal, untracked } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AgendaStore, AuthStore, ConfiguracionStore } from '@application/state';
import { Cita, CitaAgenda, EstadoConfirmacion, Rol, TipoCita } from '@domain/index';

const TIPOS: { valor: TipoCita; texto: string; corto: string }[] = [
  { valor: TipoCita.SesionSupervisada, texto: 'Sesión supervisada', corto: 'Sesión' },
  { valor: TipoCita.Reevaluacion, texto: 'Reevaluación SPPB', corto: 'Reevaluación' },
  { valor: TipoCita.EvaluacionIngreso, texto: 'Evaluación de ingreso', corto: 'Ingreso' },
  { valor: TipoCita.Bloqueo, texto: 'Bloqueado', corto: 'Bloqueo' },
];
const TEXTO_TIPO = Object.fromEntries(TIPOS.map((t) => [t.valor, t.texto]));
const TEXTO_ESTADO: Record<string, string> = {
  Pendiente: 'Pendiente',
  Confirmada: 'Confirmada',
  Cancelada: 'Cancelada',
  Asistio: 'Asistió',
  NoAsistio: 'No asistió',
};
const COLOR_ESTADO: Record<string, string> = {
  Pendiente: '#9a3412',
  Confirmada: '#166534',
  Cancelada: '#7f1d1d',
  Asistio: '#166534',
  NoAsistio: '#9a3412',
};
/** Colores por tipo de cita: fondo, borde (como en el mockup). */
const COLOR_TIPO: Record<string, { bg: string; borde: string }> = {
  [TipoCita.SesionSupervisada]: { bg: '#e3f1ef', borde: '#7fbab2' },
  [TipoCita.Reevaluacion]: { bg: '#efe6f5', borde: '#b39cc8' },
  [TipoCita.EvaluacionIngreso]: { bg: '#fdf3c4', borde: '#d9bc4a' },
  [TipoCita.Bloqueo]: { bg: '#f1f4f2', borde: '#c9d1cd' },
};
const PROG: Record<string, { bg: string; fg: string }> = {
  a: { bg: '#fbe3ec', fg: '#8c1f47' },
  b: { bg: '#fdf3c4', fg: '#6b5300' },
  c: { bg: '#eef4cf', fg: '#4a5410' },
  d: { bg: '#ddf1fa', fg: '#0b5672' },
};

const HORA_INI = 8;
const HORA_FIN = 18;
const HORAS = Array.from({ length: HORA_FIN - HORA_INI + 1 }, (_, i) => HORA_INI + i);
const hh = (h: number): string => `${String(h).padStart(2, '0')}:00`;
const mayus = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
const fmt = (d: Date, o: Intl.DateTimeFormatOptions): string => new Intl.DateTimeFormat('es-CL', o).format(d).replace(',', '');
const iso = (d: Date): string => d.toLocaleDateString('sv-SE');
const hora = (d: Date): string => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
const mismoDia = (a: Date, b: Date): boolean => a.toDateString() === b.toDateString();

interface EventoGrid {
  c: CitaAgenda;
  fila: number;
  span: number;
  titulo: string;
  tipoTexto: string;
  rango: string;
  bg: string;
  borde: string;
}
interface DiaVista {
  fecha: Date;
  dow: string;
  num: number;
  nombreLargo: string;
  esHoy: boolean;
  eventos: EventoGrid[];
  /** Horas (0-23) con alguna cita ese día. */
  ocupadas: Set<number>;
  horasAgendadas: number;
}

@Component({
  selector: 'app-agenda-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="pagina">
      <header class="cab">
        <div class="cab-t">
          <h1>Agenda</h1>
          <span class="sub">{{ subtitulo() }}</span>
        </div>
        <div class="acciones">
          <button type="button" class="btn" aria-label="Anterior" style="padding: 0 12px" (click)="mover(-1)">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"></path></svg>
          </button>
          <button type="button" class="btn" (click)="irHoy()">Hoy</button>
          <button type="button" class="btn" aria-label="Siguiente" style="padding: 0 12px" (click)="mover(1)">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 18l6-6-6-6"></path></svg>
          </button>
          <div role="radiogroup" aria-label="Vista" class="vista">
            <button type="button" role="radio" [attr.aria-checked]="vista() === 'dia'" [class.on]="vista() === 'dia'" (click)="vista.set('dia')">Día</button>
            <button type="button" role="radio" [attr.aria-checked]="vista() === 'semana'" [class.on]="vista() === 'semana'" (click)="vista.set('semana')">Semana</button>
          </div>
          <button type="button" class="btn" (click)="abrirSincronizar()">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"></rect><path d="M16 3v4M8 3v4M3 10h18"></path></svg>
            <span>Sincronizar<span class="largo"> con el teléfono</span></span>
          </button>
          <button type="button" class="btn primario" (click)="abrirForm()">+ Agendar hora</button>
        </div>
      </header>

      @if (store.error(); as e) {
        <p class="error" role="alert">{{ e }}</p>
      }

      <div class="leyenda">
        @for (t of tipos; track t.valor) {
          <span class="ley"><span class="ley-c" [style.background]="color(t.valor).bg" [style.border-color]="color(t.valor).borde"></span>{{ t.texto }}</span>
        }
        <span class="hint">Toca un espacio vacío para agendar ahí.</span>
      </div>

      <div class="cuerpo">
        <section aria-label="Calendario" class="cal">
          @if (vista() === 'dia') {
            <div role="tablist" aria-label="Día" class="tabs">
              @for (d of dias(); track d.fecha.getTime()) {
                <button type="button" role="tab" [attr.aria-selected]="mismoDia(d.fecha, diaSel())" class="tab" [class.on]="mismoDia(d.fecha, diaSel())" (click)="elegirDia(d.fecha)">
                  <span class="tab-a">{{ d.dow }} {{ d.num }}</span>
                  <span class="tab-b">{{ textoHoras(d.horasAgendadas) }}</span>
                </button>
              }
            </div>
          }

          <div class="grid-wrap">
            <div class="grid" [class.g-dia]="vista() === 'dia'" [style.grid-template-columns]="vista() === 'dia' ? '64px 1fr' : '56px repeat(' + visibles().length + ', minmax(104px, 1fr))'">
              @for (d of visibles(); track d.fecha.getTime(); let i = $index) {
                <button type="button" class="dh" [class.hoy]="d.esHoy" [attr.aria-label]="'Ver día ' + d.dow + ' ' + d.num" [style.grid-column]="i + 2" (click)="verDia(d.fecha)">
                  <span class="dh-a">{{ d.dow }}</span>
                  <span class="dh-b">{{ d.num }}</span>
                </button>
              }
              @for (h of horas; track h) {
                <div class="hr" [style.grid-row]="h - 6">{{ hh(h) }}</div>
              }
              @for (d of visibles(); track d.fecha.getTime(); let i = $index) {
                @for (h of horas; track h) {
                  <button type="button" class="cell" [attr.aria-label]="'Agendar ' + d.nombreLargo + ' ' + hh(h)" [style.grid-column]="i + 2" [style.grid-row]="h - 6" [style.background]="d.esHoy ? '#FAFCFB' : '#FFFFFF'" (click)="agendarEn(d.fecha, h)"></button>
                }
              }
              @for (d of visibles(); track d.fecha.getTime(); let i = $index) {
                @for (e of d.eventos; track e.c.id) {
                  <button type="button" class="ev" [class.sel]="e.c.id === seleccionada()?.id" [class.cancelada]="e.c.confirmacion === 'Cancelada'" [class.fila]="vista() === 'dia'" [attr.aria-pressed]="e.c.id === seleccionada()?.id"
                    [style.grid-column]="i + 2" [style.grid-row]="e.fila + ' / span ' + e.span" [style.background]="e.bg" [style.border-color]="e.c.id === seleccionada()?.id ? '#0F6B63' : e.borde" (click)="seleccionar(e.c.id)">
                    <span class="ev-s">{{ e.rango }}</span>
                    <span class="ev-n">{{ e.titulo }}</span>
                    <span class="ev-s">{{ e.tipoTexto }}</span>
                  </button>
                }
              }
            </div>
          </div>
        </section>

        <aside class="lado">
          @if (syncAbierto()) {
            <section class="card sync" aria-labelledby="sy-h">
              <div class="fila-t">
                <h2 id="sy-h" class="h2 g">Calendario del teléfono</h2>
                <button type="button" class="cerrar sm" aria-label="Cerrar" (click)="syncAbierto.set(false)">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#17211F" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg>
                </button>
              </div>
              <span class="txt">Suscribe tu calendario una sola vez: cada hora que agendes, muevas o canceles aquí aparecerá sola en el teléfono.</span>
              @for (p of proveedores; track p) {
                <div class="prov">
                  <span class="prov-t"><span class="prov-n">{{ p }}</span><span class="hint" style="color: #56635F">Con el enlace de abajo</span></span>
                  <button type="button" class="btn peq" [disabled]="!store.urlIcal()" (click)="copiar(store.urlIcal()!)">Copiar</button>
                </div>
              }
              <div class="col6">
                <span class="lbl">Enlace de suscripción (iCal)</span>
                @if (store.urlIcal(); as url) {
                  <div class="fila6">
                    <input type="text" readonly aria-label="URL de suscripción" class="url" [value]="url" (focus)="$any($event.target).select()" />
                    <button type="button" class="btn" style="min-height: 40px; padding: 0 12px; font-size: 13px" (click)="copiar(url)">{{ copiado() ? 'Copiada' : 'Copiar' }}</button>
                  </div>
                  <button type="button" class="btn peq" style="align-self: flex-start" (click)="store.rotarUrlIcal()">Generar URL nueva</button>
                  <span class="hint">Al generar una URL nueva, la anterior deja de funcionar.</span>
                } @else {
                  <button type="button" class="btn" (click)="store.cargarUrlIcal()">Mostrar mi URL</button>
                }
              </div>
              <div class="col6">
                <span class="lbl">Qué se envía al calendario</span>
                <span class="txt2">Solo hora, tipo de atención e iniciales del paciente (por ejemplo «Sesión · R.P.»). Los datos clínicos se quedan en NeuroAlivio.</span>
              </div>
            </section>
          } @else if (seleccionada(); as c) {
            <section class="card" id="detalle" aria-labelledby="det-h">
              <div class="fila-t ini">
                <div class="col2">
                  <span class="hint">{{ fechaDetalle(c) }}</span>
                  <h2 id="det-h" class="h2 g">{{ c.pacienteNombre ?? c.iniciales ?? 'Bloqueo' }}</h2>
                </div>
                @if (c.programa) {
                  <span class="prog" [style.background]="prog(c.programa).bg" [style.color]="prog(c.programa).fg">{{ c.programa }}</span>
                }
              </div>
              <div class="datos">
                <div class="dato"><span class="lbl">Tipo</span><span class="v">{{ textoTipo(c.tipo) }}</span></div>
                <div class="dato"><span class="lbl">Duración</span><span class="v">{{ duracion(c) }} min</span></div>
                @if (c.semana) {
                  <div class="dato"><span class="lbl">Semana</span><span class="v">{{ c.semana }} de {{ c.duracionCiclo }}</span></div>
                }
                @if (c.tipo !== 'Bloqueo') {
                  <div class="dato">
                    <span class="lbl">Confirmación</span>
                    <select class="conf" aria-label="Confirmación" [style.color]="colorEstado(c.confirmacion)" [value]="c.confirmacion" (change)="cambiar(c.id, $any($event.target).value)">
                      @for (e of estados; track e.valor) { <option [value]="e.valor" [selected]="e.valor === c.confirmacion">{{ e.texto }}</option> }
                    </select>
                  </div>
                }
              </div>
              @if (c.sincronizarCalendario) {
                <div class="tel">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0F6B63" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="2" width="14" height="20" rx="3"></rect><path d="M11 18h2"></path></svg>
                  En el calendario de tu teléfono
                </div>
              }
              @if (c.pacienteId && esClinico() && c.tipo !== 'Bloqueo') {
                <div class="botones">
                  <a class="btn primario" style="flex: 1 1 140px" routerLink="/sesiones" [queryParams]="{ paciente: c.pacienteId }">Iniciar sesión</a>
                  <a class="btn" style="flex: 1 1 100px" [routerLink]="['/pacientes', c.pacienteId]">Ver ficha</a>
                </div>
              }
            </section>
          }

          <section class="card" aria-labelledby="res-h">
            <h2 id="res-h" class="h2">{{ vista() === 'dia' ? 'Este día' : 'Esta semana' }}</h2>
            <div class="res">
              <div class="res-i">
                <span class="res-n">{{ resumen().horas }}</span>
                <span class="hint">{{ vista() === 'dia' ? 'horas' : 'horas agendadas' }}</span>
              </div>
              <div class="res-i">
                <span class="res-n" style="color: #166534">{{ resumen().confirmadas }}</span>
                <span class="hint">confirmadas</span>
              </div>
              @if (vista() === 'dia') {
                <div class="res-i">
                  <span class="res-n" style="color: #0a4f49">{{ resumen().libres }}</span>
                  <span class="hint">bloques libres</span>
                </div>
              } @else {
                <div class="res-i">
                  <span class="res-n" style="color: #9a3412">{{ resumen().porConfirmar }}</span>
                  <span class="hint">por confirmar</span>
                </div>
              }
            </div>
          </section>

          <section class="card rec" aria-labelledby="rec-h">
            <h2 id="rec-h" class="h2">Recomendaciones de agenda</h2>
            @if (resumen().porConfirmar > 0) {
              <div class="rec-i"><span class="pt" style="background: #c2410c"></span><span>Hay {{ resumen().porConfirmar }} {{ resumen().porConfirmar === 1 ? 'hora' : 'horas' }} sin confirmar. Envía el recordatorio 24 h antes, con la lista de lo que debe traer.</span></div>
            }
            <div class="rec-i"><span class="pt"></span><span>Al calendario del teléfono solo van hora e iniciales: así nadie ve datos clínicos si mira tu pantalla.</span></div>
          </section>
        </aside>
      </div>
    </div>

    @if (formAbierto()) {
      <div class="modal">
        <button type="button" class="velo" aria-label="Cerrar sin guardar" (click)="cerrarForm()"></button>
        <section role="dialog" aria-modal="true" aria-labelledby="f-h" class="panel">
          <header class="panel-cab">
            <div class="col4">
              <h2 id="f-h" class="h2" style="font-size: 20px">Agendar hora</h2>
              <span class="hint">{{ textoSlot() }} · se actualiza al cambiar día u hora</span>
            </div>
            <button type="button" class="cerrar" aria-label="Cerrar" (click)="cerrarForm()">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#17211F" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg>
            </button>
          </header>
          <form class="panel-cuerpo" [formGroup]="form" (ngSubmit)="crear()" id="form-cita">
            @if (form.controls.tipo.value !== 'Bloqueo') {
              <fieldset>
                <legend class="lbl">Paciente</legend>
                <div class="chips">
                  @for (p of store.pacientes(); track p.id) {
                    <button type="button" class="chip" [attr.aria-pressed]="form.controls.pacienteId.value === p.id" [class.on]="form.controls.pacienteId.value === p.id" (click)="form.controls.pacienteId.setValue(p.id)">{{ p.nombre }}</button>
                  }
                  @if (esClinico()) {
                    <a class="chip" routerLink="/pacientes/nuevo" style="display: inline-flex; align-items: center; border: 1px solid #D3DAD7; background: #FFFFFF; color: #17211F; text-decoration: none">+ Nuevo paciente</a>
                  }
                </div>
              </fieldset>
            }
            <fieldset>
              <legend class="lbl">Tipo de hora</legend>
              <div class="chips">
                @for (t of tipos; track t.valor) {
                  <button type="button" class="chip" [attr.aria-pressed]="form.controls.tipo.value === t.valor" [class.on]="form.controls.tipo.value === t.valor" (click)="elegirTipo(t.valor)">{{ t.corto }}</button>
                }
              </div>
              @if (form.controls.tipo.value === 'Bloqueo') {
                <label class="hint" style="display: flex; align-items: center; gap: 8px">Duración (min)
                  <input type="number" min="5" step="5" formControlName="duracion" style="width: 90px; min-height: 36px; padding: 0 8px; border: 1px solid #D3DAD7; border-radius: 8px" />
                </label>
              } @else {
                <span class="hint">Duración: {{ form.controls.duracion.value }} min (se ajusta en Configuración).</span>
              }
            </fieldset>
            <fieldset>
              <legend class="lbl">Día</legend>
              <div class="dias6">
                @for (d of dias(); track d.fecha.getTime()) {
                  <button type="button" class="chip dia" [attr.aria-pressed]="form.controls.fecha.value === iso(d.fecha)" [class.on]="form.controls.fecha.value === iso(d.fecha)" (click)="form.controls.fecha.setValue(iso(d.fecha))">{{ d.dow }} {{ d.num }}</button>
                }
              </div>
            </fieldset>
            <fieldset>
              <legend class="lbl">Hora</legend>
              <div class="horas4">
                @for (h of horas; track h) {
                  <button type="button" class="chip dia" [attr.aria-pressed]="form.controls.hora.value === hh(h)" [class.on]="form.controls.hora.value === hh(h)" [class.ocupada]="ocupadaSel(h)" (click)="elegirHora(h)">{{ hh(h) }}</button>
                }
              </div>
              <span class="hint">Las horas tachadas ya están ocupadas ese día.</span>
            </fieldset>
            <div class="switches">
              <div class="sw">
                <span class="sw-t"><span class="sw-n">Repetir cada semana</span><span class="hint">Mismo día y hora hasta terminar el ciclo de 12 semanas.</span></span>
                <button type="button" role="switch" class="sw-b" [class.on]="form.controls.repetir.value" [attr.aria-checked]="form.controls.repetir.value" aria-label="Repetir cada semana" (click)="alternar('repetir')"><span></span></button>
              </div>
              <div class="sw">
                <span class="sw-t"><span class="sw-n">Recordatorio por WhatsApp</span><span class="hint">24 h antes, con botón para confirmar.</span></span>
                <button type="button" role="switch" class="sw-b" [class.on]="form.controls.whatsapp.value" [attr.aria-checked]="form.controls.whatsapp.value" aria-label="Recordatorio por WhatsApp" (click)="alternar('whatsapp')"><span></span></button>
              </div>
              <div class="sw">
                <span class="sw-t"><span class="sw-n">Avisar también al cuidador</span><span class="hint">Usa el contacto de la ficha.</span></span>
                <button type="button" role="switch" class="sw-b" [class.on]="form.controls.cuidador.value" [attr.aria-checked]="form.controls.cuidador.value" aria-label="Avisar también al cuidador" (click)="alternar('cuidador')"><span></span></button>
              </div>
              <div class="sw">
                <span class="sw-t"><span class="sw-n">Agregar a mi calendario del teléfono</span><span class="hint">Se sincroniza con el calendario conectado.</span></span>
                <button type="button" role="switch" class="sw-b" [class.on]="form.controls.calendario.value" [attr.aria-checked]="form.controls.calendario.value" aria-label="Agregar a mi calendario del teléfono" (click)="alternar('calendario')"><span></span></button>
              </div>
            </div>
          </form>
          <footer class="panel-pie">
            @if (store.erroresCita().length) {
              <ul class="error" role="alert">
                @for (m of store.erroresCita(); track $index) { <li>{{ m }}</li> }
              </ul>
            }
            <div class="resumen-f">{{ resumenForm() }}</div>
            <div class="fila8">
              <button type="button" class="btn" style="flex: 1" (click)="cerrarForm()">Cancelar</button>
              <button type="submit" form="form-cita" class="btn primario" style="flex: 2">Guardar hora</button>
            </div>
          </footer>
        </section>
      </div>
    }
  `,
  styles: `
    :host { display: block; box-sizing: border-box; padding: 32px clamp(16px, 3vw, 40px); line-height: normal; }
    .pagina { max-width: 1240px; margin: 0 auto; display: flex; flex-direction: column; gap: 18px; }
    .cab { display: flex; flex-wrap: wrap; gap: 14px; justify-content: space-between; align-items: flex-end; }
    .cab-t { display: flex; flex-direction: column; gap: 4px; }
    h1 { margin: 0; font-family: var(--na-fuente-titulo); font-size: 28px; }
    .sub { font-size: 14px; color: #56635f; }
    .acciones { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
    .btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 44px; padding: 0 16px; border-radius: 10px;
      border: 1px solid #d3dad7; background: #fff; color: #17211f; font: inherit; font-size: 14px; font-weight: 600; text-decoration: none; cursor: pointer; }
    .btn.primario { background: #0f6b63; color: #fff; border-color: #0f6b63; }
    .btn.peq { min-height: 38px; padding: 0 12px; font-size: 13px; white-space: nowrap; }
    .btn:disabled { opacity: .5; cursor: default; }
    .vista { display: flex; border: 1px solid #d3dad7; border-radius: 10px; overflow: hidden; }
    .vista button { min-height: 42px; padding: 0 16px; border: none; background: #fff; color: #17211f; font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; }
    .vista button.on { background: #e3f1ef; color: #0a4f49; }
    .error { background: var(--na-error-bg); color: var(--na-error-fg); padding: 8px 12px; border-radius: 10px; margin: 0; }
    ul.error { padding-left: 28px; }
    .leyenda { display: flex; flex-wrap: wrap; gap: 10px 16px; align-items: center; }
    .ley { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; color: #2e3a37; }
    .ley-c { width: 12px; height: 12px; border-radius: 3px; border: 1.5px solid; }
    .hint { font-size: 12px; color: #56635f; line-height: 1.4; }
    .lbl { font-size: 12px; font-weight: 600; color: #56635f; }
    .cuerpo { display: flex; flex-wrap: wrap; gap: 20px; align-items: flex-start; }
    .cal { flex: 999 1 640px; min-width: 0; display: flex; flex-direction: column; gap: 10px; }
    .tabs { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 6px; }
    .tab { min-height: 56px; border-radius: 12px; border: 1px solid #d3dad7; background: #fff; color: #17211f; font: inherit; cursor: pointer;
      display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; }
    .tab.on { border-color: #0f6b63; background: #0f6b63; color: #fff; }
    .tab-a { font-size: 12px; font-weight: 600; }
    .tab-b { font-size: 11px; opacity: .85; }
    .grid-wrap { background: #fff; border: 1px solid #e1e6e4; border-radius: 16px; overflow-x: auto; }
    .grid { display: grid; grid-template-rows: 52px repeat(11, 64px); min-width: 700px; }
    .grid.g-dia { min-width: 360px; }
    .dh { grid-row: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; border: none; border-bottom: 1px solid #e1e6e4;
      border-left: 1px solid #edf1ef; background: #fff; font: inherit; cursor: pointer; }
    .dh.hoy { background: #e3f1ef; }
    .dh-a { font-size: 12px; color: #56635f; font-weight: 600; }
    .dh-b { font-size: 16px; font-weight: 700; color: #17211f; }
    .dh.hoy .dh-b { color: #0a4f49; }
    .hr { grid-column: 1; font-size: 11px; color: #56635f; text-align: right; padding: 4px 8px 0 0; border-bottom: 1px solid #edf1ef; }
    .cell { border: none; border-left: 1px solid #edf1ef; border-bottom: 1px solid #edf1ef; padding: 0; cursor: pointer; font: inherit; min-height: 0; }
    .cell:hover { background: #f0f7f6 !important; }
    .ev { margin: 3px; border-radius: 10px; border: 1.5px solid; padding: 6px 10px; display: flex; flex-direction: column; align-items: flex-start; gap: 2px 14px;
      text-align: left; font: inherit; color: #17211f; cursor: pointer; overflow: hidden; z-index: 1; min-height: 0; }
    .ev.fila { flex-direction: row; }
    .ev.sel { box-shadow: 0 0 0 2px #0f6b63; }
    .ev.cancelada { opacity: .55; text-decoration: line-through; }
    .ev-s { font-size: 11px; color: #2e3a37; }
    .ev-n { font-size: 13px; font-weight: 600; line-height: 1.2; }
    .lado { flex: 1 1 320px; min-width: 0; display: flex; flex-direction: column; gap: 16px; }
    .card { background: #fff; border: 1px solid #e1e6e4; border-radius: 16px; padding: 20px; display: flex; flex-direction: column; gap: 14px; }
    .card.sync { border: 2px solid #0f6b63; }
    .card.rec { background: #f3f8f7; border-color: #bfdcd8; }
    .h2 { margin: 0; font-family: var(--na-fuente-titulo); font-size: 16px; }
    .h2.g { font-size: 18px; }
    .fila-t { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
    .fila-t.ini { align-items: flex-start; }
    .col2 { display: flex; flex-direction: column; gap: 2px; }
    .prog { padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 700; white-space: nowrap; }
    .datos { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .dato { display: flex; flex-direction: column; gap: 2px; }
    .v { font-size: 14px; }
    .conf { min-height: 0; padding: 2px 6px; margin-left: -6px; border: 1px solid #d3dad7; border-radius: 8px; background: #fff; font-size: 14px; font-weight: 600; }
    .tel { display: flex; align-items: center; gap: 8px; font-size: 13px; color: #2e3a37; }
    .botones { display: flex; flex-wrap: wrap; gap: 8px; }
    .res { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
    .res-i { background: #f7f9f8; border-radius: 10px; padding: 10px; display: flex; flex-direction: column; gap: 2px; }
    .res-n { font-family: var(--na-fuente-titulo); font-size: 22px; font-weight: 700; color: #17211f; }
    .rec-i { display: flex; gap: 10px; align-items: flex-start; font-size: 13px; line-height: 1.45; }
    .pt { width: 8px; height: 8px; border-radius: 50%; background: #0f6b63; margin-top: 6px; flex-shrink: 0; }
    .cerrar { width: 40px; height: 40px; border: none; border-radius: 10px; background: #f1f4f2; cursor: pointer; display: flex; align-items: center; justify-content: center; flex-shrink: 0; min-height: 0; }
    .cerrar.sm { width: 36px; height: 36px; border-radius: 8px; }
    .txt { font-size: 14px; line-height: 1.5; }
    .txt2 { font-size: 13px; line-height: 1.5; }
    .prov { display: flex; gap: 12px; align-items: center; justify-content: space-between; padding: 12px; border: 1px solid #edf1ef; border-radius: 12px; }
    .prov-t { display: flex; flex-direction: column; gap: 2px; }
    .prov-n { font-size: 14px; font-weight: 600; }
    .col6 { display: flex; flex-direction: column; gap: 6px; }
    .fila6 { display: flex; gap: 6px; }
    .url { flex: 1; min-width: 0; min-height: 40px; padding: 0 10px; border: 1px solid #d3dad7; border-radius: 8px; font: inherit; font-size: 12px; color: #2e3a37; background: #f7f9f8; }
    /* Ventana lateral para agendar */
    .modal { position: fixed; inset: 0; z-index: 50; display: flex; justify-content: flex-end; }
    .velo { position: absolute; inset: 0; border: none; background: rgba(23, 33, 31, .38); cursor: pointer; min-height: 0; }
    .panel { position: relative; width: min(460px, 100%); height: 100%; background: #fff; box-shadow: -16px 0 40px rgba(23, 33, 31, .18); display: flex; flex-direction: column; }
    .panel-cab { padding: 20px 24px; border-bottom: 1px solid #e1e6e4; display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; }
    .col4 { display: flex; flex-direction: column; gap: 4px; }
    .panel-cuerpo { flex: 1; overflow-y: auto; padding: 20px 24px; display: flex; flex-direction: column; gap: 20px; }
    fieldset { border: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px; min-width: 0; }
    legend { padding: 0; margin-bottom: 6px; }
    .chips { display: flex; flex-wrap: wrap; gap: 6px; }
    .chip { min-height: 40px; padding: 0 12px; border-radius: 10px; font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; border: 1px solid #d3dad7; background: #fff; color: #17211f; }
    .chip.on { border-color: #0f6b63; background: #e3f1ef; color: #0a4f49; }
    .chip.dia { padding: 0; font-size: 12px; }
    .chip.ocupada { color: #9aa5a1; text-decoration: line-through; }
    .dias6 { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 4px; }
    .horas4 { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 4px; }
    .switches { display: flex; flex-direction: column; gap: 10px; }
    .sw { display: flex; gap: 12px; align-items: center; justify-content: space-between; }
    .sw-t { display: flex; flex-direction: column; gap: 2px; }
    .sw-n { font-size: 14px; font-weight: 600; }
    .sw-b { width: 48px; height: 28px; flex-shrink: 0; border-radius: 999px; border: none; background: #c9d1cd; padding: 3px; display: flex; justify-content: flex-start; cursor: pointer; min-height: 0; }
    .sw-b.on { background: #0f6b63; justify-content: flex-end; }
    .sw-b span { width: 22px; height: 22px; border-radius: 50%; background: #fff; display: block; }
    .panel-pie { padding: 16px 24px 20px; border-top: 1px solid #e1e6e4; display: flex; flex-direction: column; gap: 10px; background: #fff; }
    .resumen-f { background: #f7f9f8; border-radius: 10px; padding: 10px 12px; font-size: 13px; line-height: 1.45; }
    .fila8 { display: flex; gap: 8px; }

    /* Tablet: el calendario ocupa todo el ancho y la columna lateral va debajo en dos columnas */
    @media (max-width: 1023px) {
      .grid:not(.g-dia) { grid-template-columns: 48px repeat(6, minmax(84px, 1fr)) !important; min-width: 0; }
      .ev { padding: 4px 6px; margin: 2px; }
      .ev-n { font-size: 12px; }
      .lado { flex: 1 1 100%; display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); align-items: start; }
    }

    /* Teléfono */
    @media (max-width: 768px) {
      :host { padding: 20px 16px; }
      h1 { font-size: 24px; }
      .pagina { gap: 14px; }
      .cab { align-items: stretch; }
      .acciones { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 8px; width: 100%; }
      .acciones > :nth-child(1) { grid-column: span 1; }
      .acciones > :nth-child(2) { grid-column: span 4; }
      .acciones > :nth-child(3) { grid-column: span 1; }
      .acciones > :nth-child(4) { grid-column: 1 / -1; }
      .acciones > :nth-child(5) { grid-column: span 3; }
      .acciones > :nth-child(6) { grid-column: span 3; }
      .acciones .btn { padding: 0 10px; }
      .largo { display: none; }
      .vista { width: 100%; }
      .vista button { flex: 1; min-height: 44px; }
      .leyenda { gap: 6px 12px; }
      .tabs { gap: 4px; }
      .tab { min-height: 56px; border-radius: 10px; }
      .grid-wrap { -webkit-overflow-scrolling: touch; overscroll-behavior-x: contain; }
      .grid.g-dia { min-width: 0; }
      .ev.fila { flex-wrap: wrap; }
      .card { padding: 16px; }
      .lado { display: flex; align-items: stretch; }
      .chip { min-height: 44px; }
      .cerrar, .cerrar.sm { width: 44px; height: 44px; }
      .btn.peq { min-height: 44px; }
      .conf { min-height: 36px; padding: 4px 8px; }
      .dias6 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
      .horas4 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
      /* Panel de sincronizar: pantalla completa (si no, quedaría debajo del calendario) */
      .card.sync { position: fixed; inset: 0; z-index: 50; border: none; border-radius: 0; overflow-y: auto; padding: 20px 16px 32px; }
      /* Ventana de agendar: pantalla completa */
      .panel { width: 100%; box-shadow: none; }
      .panel-cab, .panel-cuerpo { padding-left: 16px; padding-right: 16px; }
      .panel-pie { padding: 12px 16px calc(16px + env(safe-area-inset-bottom)); }
    }
  `,
})
export class AgendaPageComponent implements OnInit {
  protected readonly store = inject(AgendaStore);
  private readonly auth = inject(AuthStore);
  private readonly config = inject(ConfiguracionStore);
  private readonly fb = inject(FormBuilder).nonNullable;

  protected readonly hoy = new Date();
  protected readonly tipos = TIPOS;
  protected readonly horas = HORAS;
  protected readonly proveedores = ['Google Calendar', 'Calendario de iPhone', 'Outlook'];
  protected readonly hh = hh;
  protected readonly iso = iso;
  protected readonly mismoDia = mismoDia;
  protected readonly estados = Object.values(EstadoConfirmacion).map((valor) => ({ valor, texto: TEXTO_ESTADO[valor] }));

  protected readonly vista = signal<'dia' | 'semana'>('semana');
  protected readonly diaSel = signal<Date>(new Date());
  protected readonly selId = signal<string | null>(null);
  protected readonly formAbierto = signal(false);
  protected readonly syncAbierto = signal(false);
  protected readonly copiado = signal(false);

  protected readonly form = this.fb.group({
    tipo: TipoCita.SesionSupervisada as string,
    pacienteId: '',
    fecha: iso(new Date()),
    hora: '09:00',
    duracion: 60,
    repetir: false,
    whatsapp: false,
    cuidador: false,
    calendario: false,
  });

  /** Lunes a sábado de la semana mostrada, ya preparados para la grilla. */
  protected readonly dias = computed<DiaVista[]>(() =>
    this.store.dias().slice(0, 6).map((d) => {
      const citas = d.citas.filter((c) => c.confirmacion !== 'Cancelada');
      const ocupadas = new Set<number>();
      let min = 0;
      for (const c of citas) {
        const finMin = c.fin.getHours() * 60 + c.fin.getMinutes();
        ocupadas.add(c.inicio.getHours());
        for (let t = c.inicio.getHours() + 1; t * 60 < finMin; t++) ocupadas.add(t);
        if (c.tipo !== TipoCita.Bloqueo) min += (c.fin.getTime() - c.inicio.getTime()) / 60000;
      }
      const eventos: EventoGrid[] = d.citas.map((c) => {
        const h = Math.min(Math.max(c.inicio.getHours(), HORA_INI), HORA_FIN);
        const inicioHora = new Date(c.inicio.getFullYear(), c.inicio.getMonth(), c.inicio.getDate(), c.inicio.getHours());
        const span = Math.max(1, Math.min(Math.ceil((c.fin.getTime() - inicioHora.getTime()) / 3600000), HORA_FIN - h + 1));
        const col = COLOR_TIPO[c.tipo] ?? COLOR_TIPO[TipoCita.Bloqueo];
        return {
          c,
          fila: h - HORA_INI + 2,
          span,
          titulo: c.tipo === TipoCita.Bloqueo ? (c.pacienteNombre ?? 'Sin atención') : (c.pacienteNombre ?? c.iniciales ?? 'Paciente'),
          tipoTexto: TEXTO_TIPO[c.tipo] ?? c.tipo,
          rango: `${hora(c.inicio)} – ${hora(c.fin)}`,
          bg: col.bg,
          borde: col.borde,
        };
      });
      return {
        fecha: d.fecha,
        dow: mayus(fmt(d.fecha, { weekday: 'short' }).replace('.', '')),
        num: d.fecha.getDate(),
        nombreLargo: mayus(fmt(d.fecha, { weekday: 'long' })),
        esHoy: mismoDia(d.fecha, this.hoy),
        eventos,
        ocupadas,
        horasAgendadas: min / 60,
      };
    }),
  );

  protected readonly visibles = computed(() => {
    if (this.vista() === 'semana') return this.dias();
    const d = this.dias().find((x) => mismoDia(x.fecha, this.diaSel())) ?? this.dias()[0];
    return d ? [d] : [];
  });

  protected readonly todasCitas = computed(() => this.visibles().flatMap((d) => d.eventos.map((e) => e.c)));

  protected readonly seleccionada = computed<CitaAgenda | null>(() => {
    const l = this.todasCitas();
    return l.find((c) => c.id === this.selId()) ?? l[0] ?? null;
  });

  protected readonly resumen = computed(() => {
    const vis = this.visibles();
    const citas = this.todasCitas().filter((c) => c.tipo !== TipoCita.Bloqueo && c.confirmacion !== 'Cancelada');
    const horas = vis.reduce((a, d) => a + d.horasAgendadas, 0);
    const libres = vis[0] ? HORAS.length - HORAS.filter((h) => vis[0].ocupadas.has(h)).length : HORAS.length;
    return {
      horas: Number.isInteger(horas) ? horas : Math.round(horas * 10) / 10,
      confirmadas: citas.filter((c) => c.confirmacion === 'Confirmada' || c.confirmacion === 'Asistio').length,
      porConfirmar: citas.filter((c) => c.confirmacion === 'Pendiente').length,
      libres,
    };
  });

  protected readonly subtitulo = computed(() => {
    if (this.vista() === 'dia') {
      const d = this.diaSel();
      return mayus(fmt(d, { weekday: 'long', day: 'numeric', month: 'long' })) + (mismoDia(d, this.hoy) ? ' · hoy' : '');
    }
    const l = this.dias();
    if (!l.length) return '';
    const a = l[0].fecha;
    const b = l[l.length - 1].fecha;
    return a.getMonth() === b.getMonth()
      ? `Semana del ${a.getDate()} al ${b.getDate()} de ${fmt(b, { month: 'long' })}`
      : `Semana del ${a.getDate()} de ${fmt(a, { month: 'long' })} al ${b.getDate()} de ${fmt(b, { month: 'long' })}`;
  });

  constructor() {
    // La configuración se carga en el layout: al llegar, se aplica la duración por defecto del tipo elegido.
    effect(() => {
      if (this.config.config()) untracked(() => this.ajustarDuracion());
    });
  }

  ngOnInit(): void {
    // En teléfono la vista por defecto es la del día (la semana completa no cabe).
    if (typeof window !== 'undefined' && window.matchMedia('(max-width: 768px)').matches) this.vista.set('dia');
    void this.store.cargarSemana();
    void this.store.cargarPacientes();
    this.ajustarDuracion();
  }

  @HostListener('document:keydown.escape')
  protected alEscape(): void {
    if (this.formAbierto()) this.cerrarForm();
  }

  protected esClinico(): boolean {
    const r = this.auth.usuario()?.rol;
    return r === Rol.Administrador || r === Rol.Kinesiologo;
  }

  protected textoTipo(t: string): string {
    return TEXTO_TIPO[t] ?? t;
  }
  protected color(t: string): { bg: string; borde: string } {
    return COLOR_TIPO[t];
  }
  protected prog(p: string): { bg: string; fg: string } {
    return PROG[(p.trim()[0] ?? '').toLowerCase()] ?? { bg: '#e8ecea', fg: '#2e3a37' };
  }
  protected colorEstado(e: string): string {
    return COLOR_ESTADO[e] ?? '#17211f';
  }
  protected duracion(c: CitaAgenda): number {
    return Math.round((c.fin.getTime() - c.inicio.getTime()) / 60000);
  }
  protected textoHoras(h: number): string {
    if (h === 0) return 'libre';
    const v = Number.isInteger(h) ? h : Math.round(h * 10) / 10;
    return `${v} ${v === 1 ? 'hora' : 'horas'}`;
  }
  protected fechaDetalle(c: CitaAgenda): string {
    return `${mayus(fmt(c.inicio, { weekday: 'long', day: 'numeric', month: 'short' }).replace('.', ''))} · ${hora(c.inicio)}${mismoDia(c.inicio, this.hoy) ? ' · hoy' : ''}`;
  }

  // --- Navegación ---
  protected mover(n: number): void {
    if (this.vista() === 'semana') {
      void this.store.moverSemanas(n);
      return;
    }
    const d = this.diaSel();
    this.irADia(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n));
  }

  protected irHoy(): void {
    this.irADia(new Date());
  }

  private irADia(f: Date): void {
    this.diaSel.set(f);
    const lista = this.store.dias();
    const dentro = lista.slice(0, 6).some((d) => mismoDia(d.fecha, f));
    if (!dentro) void this.store.cargarSemana(f);
  }

  protected elegirDia(f: Date): void {
    this.diaSel.set(f);
  }

  protected verDia(f: Date): void {
    this.diaSel.set(f);
    this.vista.set('dia');
  }

  protected seleccionar(id: string): void {
    this.selId.set(id);
    this.syncAbierto.set(false);
    if (typeof window !== 'undefined' && window.matchMedia('(max-width: 768px)').matches) {
      setTimeout(() => document.getElementById('detalle')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    }
  }

  protected cambiar(id: string, estado: string): void {
    void this.store.confirmar(id, estado as EstadoConfirmacion);
  }

  // --- Calendario del teléfono ---
  protected abrirSincronizar(): void {
    this.syncAbierto.set(true);
    if (!this.store.urlIcal()) void this.store.cargarUrlIcal();
  }

  protected async copiar(url: string): Promise<void> {
    await navigator.clipboard.writeText(url);
    this.copiado.set(true);
    setTimeout(() => this.copiado.set(false), 2000);
  }

  // --- Agendar ---
  protected abrirForm(fecha?: Date, h?: number): void {
    const f = fecha ?? (this.vista() === 'dia' ? this.diaSel() : this.dias().find((d) => d.esHoy)?.fecha ?? this.dias()[0]?.fecha ?? new Date());
    this.form.patchValue({ fecha: iso(f), ...(h !== undefined ? { hora: hh(h) } : {}) });
    this.formAbierto.set(true);
  }

  protected agendarEn(f: Date, h: number): void {
    this.abrirForm(f, h);
  }

  protected cerrarForm(): void {
    this.formAbierto.set(false);
  }

  protected elegirTipo(t: TipoCita): void {
    this.form.controls.tipo.setValue(t);
    this.ajustarDuracion();
  }

  protected elegirHora(h: number): void {
    if (this.ocupadaSel(h)) return;
    this.form.controls.hora.setValue(hh(h));
  }

  protected ocupadaSel(h: number): boolean {
    const d = this.dias().find((x) => iso(x.fecha) === this.form.controls.fecha.value);
    return !!d?.ocupadas.has(h);
  }

  protected alternar(campo: 'repetir' | 'whatsapp' | 'cuidador' | 'calendario'): void {
    const c = this.form.controls[campo];
    c.setValue(!c.value);
  }

  protected textoSlot(): string {
    const v = this.form.getRawValue();
    const f = new Date(`${v.fecha}T${v.hora}`);
    return `${mayus(fmt(f, { weekday: 'long', day: 'numeric', month: 'short' }).replace('.', ''))} · ${v.hora}`;
  }

  protected resumenForm(): string {
    const v = this.form.getRawValue();
    const f = new Date(`${v.fecha}T${v.hora}`);
    const pac = this.store.pacientes().find((p) => p.id === v.pacienteId)?.nombre;
    return [
      TEXTO_TIPO[v.tipo],
      v.tipo !== TipoCita.Bloqueo ? (pac ?? 'elige un paciente') : null,
      `${mayus(fmt(f, { weekday: 'long', day: 'numeric', month: 'short' }).replace('.', ''))}, ${v.hora}`,
      v.repetir ? 'cada semana' : null,
    ].filter(Boolean).join(' · ');
  }

  /** Duración por defecto del tipo de cita elegido, según Configuración → Agenda. */
  protected ajustarDuracion(): void {
    const c = this.config.config();
    if (!c) return;
    const d: Record<string, number> = {
      [TipoCita.SesionSupervisada]: c.duracionSesionSupervisadaMin,
      [TipoCita.Reevaluacion]: c.duracionReevaluacionMin,
      [TipoCita.EvaluacionIngreso]: c.duracionEvaluacionIngresoMin,
    };
    const min = d[this.form.controls.tipo.value];
    if (min) this.form.controls.duracion.setValue(min);
  }

  protected async crear(): Promise<void> {
    const v = this.form.getRawValue();
    const inicio = new Date(`${v.fecha}T${v.hora}`);
    const cita: Cita = {
      id: crypto.randomUUID(),
      pacienteId: v.tipo === TipoCita.Bloqueo ? null : v.pacienteId || null,
      tipo: v.tipo as TipoCita,
      inicio,
      fin: new Date(inicio.getTime() + Number(v.duracion) * 60000),
      confirmacion: EstadoConfirmacion.Pendiente,
      recordatorioWhatsApp: v.whatsapp,
      avisarCuidador: v.cuidador,
      repetirSemanalmenteHastaFinCiclo: v.repetir,
      sincronizarCalendario: v.calendario,
    };
    if (await this.store.crear(cita)) this.formAbierto.set(false);
  }
}
