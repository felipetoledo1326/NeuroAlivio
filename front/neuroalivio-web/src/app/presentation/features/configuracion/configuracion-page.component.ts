import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input, output, signal } from '@angular/core';
import QRCode from 'qrcode';
import { ConfiguracionStore, AuthStore } from '@application/state';
import { Configuracion, Rol } from '@domain/index';

type Clave = keyof Configuracion;
interface Op {
  v: string | number;
  t: string;
}

/** Fila con título, ayuda e interruptor (idéntica al mockup). */
@Component({
  selector: 'app-fila-interruptor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="fila">
      <span class="txt">
        <span class="t">{{ titulo() }}</span>
        <span class="hint">{{ ayuda() }}@if (sinEfecto()) { · aún sin efecto }</span>
      </span>
      <ng-content>
        <button
          type="button"
          role="switch"
          [attr.aria-checked]="activo()"
          [attr.aria-label]="titulo()"
          [disabled]="deshabilitado()"
          [class.on]="activo()"
          (click)="cambio.emit(!activo())"
        >
          <span class="perilla"></span>
        </button>
      </ng-content>
    </div>
  `,
  styles: `
    .fila { display: flex; gap: 14px; align-items: center; justify-content: space-between; padding: 12px 14px; border: 1px solid #edf1ef; border-radius: 12px; }
    .txt { display: flex; flex-direction: column; gap: 2px; }
    .t { font-size: 14px; font-weight: 600; }
    .hint { font-size: 12px; color: #56635f; font-weight: 400; line-height: 1.45; }
    button { width: 48px; height: 28px; min-height: 0; flex-shrink: 0; border-radius: 999px; border: none; background: #c9d1cd; padding: 3px; display: flex; justify-content: flex-start; cursor: pointer; }
    button.on { background: #0f6b63; justify-content: flex-end; }
    button:disabled { cursor: default; }
    .perilla { width: 22px; height: 22px; border-radius: 50%; background: #fff; display: block; }
  `,
})
export class FilaInterruptorComponent {
  readonly titulo = input.required<string>();
  readonly ayuda = input('');
  readonly activo = input(false);
  readonly deshabilitado = input(false);
  readonly sinEfecto = input(false);
  readonly cambio = output<boolean>();
}

interface FilaUmbral {
  titulo: string;
  claves: string[];
  formato: (v: number[]) => string;
  descripcion: string;
}

const num = (n: number) => String(n).replace('.', ',');

const UMBRALES: FilaUmbral[] = [
  {
    titulo: 'Presión arterial para suspender',
    claves: ['PA_SISTOLICA_SUSPENSION', 'PA_DIASTOLICA_SUSPENSION'],
    formato: (v) => `> ${v[0]}/${v[1]} mmHg`,
    descripcion: 'Bandera roja en la sesión y aviso a la administradora.',
  },
  { titulo: 'Dolor durante el ejercicio (EVA)', claves: ['EVA_MAX'], formato: (v) => `> ${v[0]} / 10`, descripcion: 'Marca el ejercicio y sugiere bajar la carga.' },
  { titulo: 'Timed Up and Go', claves: ['TUG_SEGUNDOS'], formato: (v) => `> ${num(v[0])} s`, descripcion: 'Marca riesgo alto de caídas y sugiere el componente E.' },
  { titulo: 'Velocidad de marcha 6 m', claves: ['VM_MS'], formato: (v) => `< ${num(v[0])} m/s`, descripcion: 'Mantiene el componente E en el reporte.' },
  { titulo: 'Meta de adherencia semanal', claves: ['META_ADHERENCIA_PCT'], formato: (v) => `${num(v[0])}%`, descripcion: 'Bajo la meta: alerta en el panel y sugiere repetir la semana.' },
  { titulo: 'Caídas en el último año', claves: ['CAIDAS_MIN'], formato: (v) => `≥ ${v[0]}`, descripcion: 'Riesgo de caídas al ingreso.' },
  { titulo: 'Inasistencias seguidas', claves: ['INASISTENCIAS_SEGUIDAS'], formato: (v) => `${v[0]}`, descripcion: 'Aviso para contactar al paciente o cuidador.' },
];

const SECCIONES = [
  { id: 'consulta', t: 'Consulta' },
  { id: 'equipo', t: 'Equipo y permisos' },
  { id: 'horario', t: 'Horario y agenda' },
  { id: 'programa', t: 'Programa clínico' },
  { id: 'alertas', t: 'Umbrales de alerta' },
  { id: 'avisos', t: 'Notificaciones' },
  { id: 'app', t: 'App y calendario' },
  { id: 'datos', t: 'Seguridad y datos' },
];

const DIAS: { clave: string; corto: string }[] = [
  { clave: 'Monday', corto: 'Lun' },
  { clave: 'Tuesday', corto: 'Mar' },
  { clave: 'Wednesday', corto: 'Mié' },
  { clave: 'Thursday', corto: 'Jue' },
  { clave: 'Friday', corto: 'Vie' },
  { clave: 'Saturday', corto: 'Sáb' },
  { clave: 'Sunday', corto: 'Dom' },
];

const PROGRAMAS: { p: string; bg: string; fg: string }[] = [
  { p: 'A', bg: '#fbe3ec', fg: '#8c1f47' },
  { p: 'B', bg: '#fdf3c4', fg: '#6b5300' },
  { p: 'C1', bg: '#eef4cf', fg: '#4a5410' },
  { p: 'C2', bg: '#eef4cf', fg: '#4a5410' },
  { p: 'D', bg: '#ddf1fa', fg: '#0b5672' },
];

const ROLES: { rol: string; ayuda: string; permisos: [string, 'ok' | 'ver' | 'no'][] }[] = [
  { rol: 'Administrador', ayuda: 'Dueña de la consulta', permisos: [['Completo', 'ok'], ['Completo', 'ok'], ['Completo', 'ok'], ['Completo', 'ok']] },
  { rol: 'Kinesiólogo', ayuda: 'Atiende pacientes', permisos: [['Completo', 'ok'], ['Sus pacientes', 'ok'], ['Solo ver', 'ver'], ['Sin acceso', 'no']] },
  { rol: 'Recepción', ayuda: 'Agenda y confirmaciones', permisos: [['Completo', 'ok'], ['Sin acceso', 'no'], ['Sin acceso', 'no'], ['Sin acceso', 'no']] },
];

@Component({
  selector: 'app-configuracion-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FilaInterruptorComponent],
  template: `
    <div class="pagina">
      <header class="cab">
        <div class="cab-txt">
          <h1>Configuración</h1>
          <span class="sub">Solo la administradora puede cambiar estas opciones.</span>
        </div>
        @if (puedeEditar()) {
          <button type="button" class="btn guardar" (click)="guardar()">Guardar cambios</button>
        }
      </header>

      @if (store.cargando()) { <p>Cargando…</p> }
      @if (store.errores().length) {
        <ul class="error" role="alert">@for (m of store.errores(); track $index) { <li>{{ m }}</li> }</ul>
      }
      @if (store.guardado()) { <p class="ok" role="status">Cambios guardados.</p> }

      @if (borrador(); as c) {
        <div class="cuerpo">
          <nav class="snbar" aria-label="Secciones">
            @for (s of secciones; track s.id) {
              <a class="sn" [href]="'#' + s.id" (click)="ir($event, s.id)">{{ s.t }}</a>
            }
          </nav>

          <div class="secciones">
            <section id="consulta" class="card" aria-labelledby="s1">
              <h2 id="s1" class="h2">Consulta</h2>
              <div class="logo-fila">
                <div class="logo">N</div>
                <div class="logo-txt">
                  <button type="button" class="btn" aria-disabled="true" title="Aún sin efecto" style="align-self: flex-start">Subir logo</button>
                  <span class="hint">Aparece en la pauta impresa del paciente y en los reportes PDF.</span>
                </div>
              </div>
              <div class="grid">
                <label class="fl">Nombre de la consulta<input class="inp" type="text" [disabled]="!puedeEditar()" [value]="c.nombre" (input)="fijarTexto('nombre', $any($event.target).value)" /></label>
                <label class="fl">Profesional responsable<input class="inp" type="text" [disabled]="!puedeEditar()" [value]="c.profesionalResponsable ?? ''" (input)="fijarTexto('profesionalResponsable', $any($event.target).value)" /></label>
                <label class="fl">N.º registro Superintendencia de Salud<input class="inp" type="text" placeholder="[N.º REGISTRO]" [disabled]="!puedeEditar()" [value]="c.registroSuperintendenciaSalud ?? ''" (input)="fijarTexto('registroSuperintendenciaSalud', $any($event.target).value)" /></label>
                <label class="fl">Teléfono / WhatsApp<input class="inp" type="tel" placeholder="+56 9 …" [disabled]="!puedeEditar()" [value]="c.telefono ?? ''" (input)="fijarTexto('telefono', $any($event.target).value)" /></label>
                <label class="fl">Dirección de atención<input class="inp" type="text" placeholder="[DIRECCIÓN]" [disabled]="!puedeEditar()" [value]="c.direccion ?? ''" (input)="fijarTexto('direccion', $any($event.target).value)" /></label>
                <label class="fl">Modalidad
                  <select class="inp" [disabled]="!puedeEditar()" (change)="fijar('modalidad', $any($event.target).value)">
                    @for (o of modalidades; track o.v) { <option [value]="o.v" [selected]="c.modalidad === o.v">{{ o.t }}</option> }
                  </select>
                </label>
              </div>
            </section>

            <section id="equipo" class="card" aria-labelledby="s2">
              <div class="fila-t">
                <h2 id="s2" class="h2">Equipo y permisos</h2>
                <button type="button" class="btn" aria-disabled="true" title="Aún sin efecto">Invitar persona</button>
              </div>
              <div class="scroll">
                <table class="t-permisos" style="min-width: 520px">
                  <thead><tr><th class="th">Rol</th><th class="th">Agenda</th><th class="th">Ficha y sesiones</th><th class="th">Reportes</th><th class="th">Configuración</th></tr></thead>
                  <tbody>
                    @for (r of roles; track r.rol) {
                      <tr>
                        <td class="td"><span style="font-weight: 600">{{ r.rol }}</span><br /><span class="hint">{{ r.ayuda }}</span></td>
                        @for (p of r.permisos; track $index) {
                          <td class="td" [attr.data-label]="etiquetasPermisos[$index]"><span class="pill" [class.ver]="p[1] === 'ver'" [class.no]="p[1] === 'no'">{{ p[0] }}</span></td>
                        }
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
              @if (usuario(); as u) {
                <div class="persona">
                  <span class="avatar">{{ iniciales() }}</span>
                  <span class="persona-txt"><span style="font-weight: 600; font-size: 14px">{{ u.nombre }}</span></span>
                  <span class="pill rol">{{ rolEtiqueta() }}</span>
                </div>
              }
              <div class="reco"><strong>Recomendado:</strong> si sumas recepción, dale solo acceso a la agenda. La ficha clínica debe verla únicamente quien atiende al paciente.</div>
            </section>

            <section id="horario" class="card" aria-labelledby="s3">
              <h2 id="s3" class="h2">Horario y agenda</h2>
              <div style="display: flex; flex-direction: column; gap: 8px">
                <span style="font-size: 13px; font-weight: 600">Días de atención</span>
                <div class="chips">
                  @for (d of dias; track d.clave) {
                    <button type="button" class="dia" [class.on]="diasActivos().has(d.clave)" [attr.aria-pressed]="diasActivos().has(d.clave)" [disabled]="!puedeEditar()" (click)="alternarDia(d.clave)">{{ d.corto }}</button>
                  }
                </div>
              </div>
              <div class="grid">
                <label class="fl">Hora de inicio<input class="inp" type="time" [disabled]="!puedeEditar()" [value]="inicio()" (change)="fijarHora('inicio', $any($event.target).value)" /></label>
                <label class="fl">Hora de término<input class="inp" type="time" [disabled]="!puedeEditar()" [value]="fin()" (change)="fijarHora('fin', $any($event.target).value)" /></label>
                <label class="fl">Duración sesión supervisada
                  <select class="inp" [disabled]="!puedeEditar()" (change)="fijarNum('duracionSesionSupervisadaMin', $any($event.target).value)">
                    @for (o of ops('duracionSesionSupervisadaMin', [45, 60, 30], ' min'); track o.v) { <option [value]="o.v" [selected]="c.duracionSesionSupervisadaMin === o.v">{{ o.t }}</option> }
                  </select>
                </label>
                <label class="fl">Duración evaluación (ingreso o SPPB)
                  <select class="inp" [disabled]="!puedeEditar()" (change)="fijarNum('duracionEvaluacionIngresoMin', $any($event.target).value)">
                    @for (o of ops('duracionEvaluacionIngresoMin', [60, 45], ' min'); track o.v) { <option [value]="o.v" [selected]="c.duracionEvaluacionIngresoMin === o.v">{{ o.t }}</option> }
                  </select>
                </label>
                <label class="fl">Tiempo entre pacientes
                  <select class="inp" [disabled]="!puedeEditar()" (change)="fijarNum('tiempoEntrePacientesMin', $any($event.target).value)">
                    @for (o of opsEntre(); track o.v) { <option [value]="o.v" [selected]="c.tiempoEntrePacientesMin === o.v">{{ o.t }}</option> }
                  </select>
                </label>
                <label class="fl">Sesiones supervisadas por semana (por defecto)
                  <select class="inp" [disabled]="!puedeEditar()" (change)="fijarNum('sesionesPorSemanaPorDefecto', $any($event.target).value)">
                    @for (o of ops('sesionesPorSemanaPorDefecto', [2, 3, 1], ''); track o.v) { <option [value]="o.v" [selected]="c.sesionesPorSemanaPorDefecto === o.v">{{ o.t }}</option> }
                  </select>
                </label>
              </div>
              <div class="reco"><strong>Recomendado:</strong> 2 sesiones supervisadas por semana en días alternos y el resto de la organización diaria Vivifrail en casa, con la pauta impresa. Deja 15 minutos entre pacientes para registrar la sesión.</div>
            </section>

            <section id="programa" class="card" aria-labelledby="s4">
              <h2 id="s4" class="h2">Programa clínico</h2>
              <div style="display: flex; flex-direction: column; gap: 8px">
                <span style="font-size: 13px; font-weight: 600">Programas habilitados</span>
                <div class="chips">
                  @for (x of programas; track x.p) {
                    <button type="button" class="prog" [class.on]="c.programasHabilitados.includes(x.p)" [style.--bg]="x.bg" [style.--fg]="x.fg"
                      [attr.aria-pressed]="c.programasHabilitados.includes(x.p)" [disabled]="!puedeEditar()" (click)="alternarPrograma(x.p)">{{ c.programasHabilitados.includes(x.p) ? '✓ ' : '' }}{{ x.p }}</button>
                  }
                  <button type="button" class="prog" [class.on]="c.componenteEHabilitado" style="--bg: #efe6f5; --fg: #5b3577"
                    [attr.aria-pressed]="c.componenteEHabilitado" [disabled]="!puedeEditar()" (click)="fijar('componenteEHabilitado', !c.componenteEHabilitado)">{{ c.componenteEHabilitado ? '✓ ' : '' }}E (caídas)</button>
                </div>
              </div>
              <div class="grid">
                <label class="fl">Duración del ciclo
                  <select class="inp" [disabled]="!puedeEditar()" (change)="fijarNum('duracionCicloSemanas', $any($event.target).value)">
                    @for (o of ops('duracionCicloSemanas', [12, 8, 16], ' semanas'); track o.v) { <option [value]="o.v" [selected]="c.duracionCicloSemanas === o.v">{{ o.t }}</option> }
                  </select>
                </label>
                <label class="fl">Reevaluación SPPB
                  <select class="inp" [disabled]="!puedeEditar()" (change)="fijar('reevaluacion', $any($event.target).value)">
                    @for (o of reevaluaciones; track o.v) { <option [value]="o.v" [selected]="c.reevaluacion === o.v">{{ o.t }}</option> }
                  </select>
                </label>
                <label class="fl">Si no logra 80% en la semana
                  <select class="inp" [disabled]="!puedeEditar()" (change)="fijar('accionBajaAdherencia', $any($event.target).value)">
                    @for (o of acciones; track o.v) { <option [value]="o.v" [selected]="c.accionBajaAdherencia === o.v">{{ o.t }}</option> }
                  </select>
                </label>
              </div>
              <div style="display: flex; flex-direction: column; gap: 10px">
                <span style="font-size: 13px; font-weight: 600">Bloques adicionales disponibles</span>
                <app-fila-interruptor titulo="Isométricos para tendinopatía" ayuda="Analgesia previa a la fuerza de pierna, como en las fichas de semana 3 y 4."
                  [activo]="c.isometricosHabilitados" [deshabilitado]="!puedeEditar()" (cambio)="fijar('isometricosHabilitados', $event)" />
                <app-fila-interruptor titulo="Atención a domicilio" ayuda="Agrega dirección y tiempo de traslado al agendar." [sinEfecto]="true"
                  [activo]="c.atencionDomicilio" [deshabilitado]="!puedeEditar()" (cambio)="fijar('atencionDomicilio', $event)" />
              </div>
              <div class="reco"><strong>Recomendado:</strong> agregar una reevaluación en la semana 6. La guía Vivifrail evalúa al inicio y al final, pero un control a mitad del ciclo permite cambiar de nivel antes (como Héctor, que podría pasar a C2).</div>
            </section>

            <section id="alertas" class="card" aria-labelledby="s5">
              <h2 id="s5" class="h2">Umbrales de alerta</h2>
              <span class="hint">El sistema los usa para mostrar alertas en la sesión, el panel y los reportes. Valores por defecto tomados de la guía Vivifrail y tus fichas.</span>
              <div class="scroll">
                <table class="t-umbrales" style="min-width: 560px">
                  <thead><tr><th class="th">Indicador</th><th class="th" style="width: 160px">Valor</th><th class="th">Qué hace el sistema</th></tr></thead>
                  <tbody>
                    @for (f of umbrales; track f.titulo) {
                      <tr>
                        <td class="td" style="font-weight: 600">{{ f.titulo }}</td>
                        <td class="td val-td"><input class="inp" type="text" [attr.aria-label]="f.titulo" [disabled]="!puedeEditar()" [value]="formatoUmbral(f)" (change)="cambiarUmbral(f, $event)" /></td>
                        <td class="td hint" style="font-size: 13px">{{ f.descripcion }}</td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            </section>

            <section id="avisos" class="card" aria-labelledby="s6">
              <h2 id="s6" class="h2">Notificaciones</h2>
              <app-fila-interruptor titulo="Recordatorio de hora al paciente" ayuda="WhatsApp 24 h antes, con botón para confirmar o reagendar." [sinEfecto]="true"
                [activo]="c.recordatorioPaciente" [deshabilitado]="!puedeEditar()" (cambio)="fijar('recordatorioPaciente', $event)" />
              <app-fila-interruptor titulo="Copiar recordatorios al cuidador" ayuda="Usa el contacto de cuidador de la ficha." [sinEfecto]="true"
                [activo]="c.copiarRecordatorioCuidador" [deshabilitado]="!puedeEditar()" (cambio)="fijar('copiarRecordatorioCuidador', $event)" />
              <app-fila-interruptor titulo="Alerta inmediata por bandera roja" ayuda="Aviso a la administradora cuando se suspende una sesión." [sinEfecto]="true"
                [activo]="c.alertaBanderaRoja" [deshabilitado]="!puedeEditar()" (cambio)="fijar('alertaBanderaRoja', $event)" />
              <app-fila-interruptor titulo="Aviso de adherencia bajo la meta" ayuda="Al cerrar la semana de cada paciente." [sinEfecto]="true"
                [activo]="c.avisoAdherenciaBajaMeta" [deshabilitado]="!puedeEditar()" (cambio)="fijar('avisoAdherenciaBajaMeta', $event)" />
              <app-fila-interruptor titulo="Resumen semanal" ayuda="Lunes 08:00: horas de la semana, alertas y reevaluaciones pendientes." [sinEfecto]="true"
                [activo]="c.resumenSemanal" [deshabilitado]="!puedeEditar()" (cambio)="fijar('resumenSemanal', $event)" />
              <app-fila-interruptor titulo="Reporte mensual al médico tratante" ayuda="PDF de avance. Solo para pacientes con consentimiento firmado." [sinEfecto]="true"
                [activo]="c.reporteMensualMedico" [deshabilitado]="!puedeEditar()" (cambio)="fijar('reporteMensualMedico', $event)" />
              <div class="reco"><strong>Recomendado:</strong> muchos pacientes de este programa dependen de un cuidador. Envía los recordatorios también a su número, y pide consentimiento antes de mandar reportes al médico tratante.</div>
            </section>

            <section id="app" class="card" aria-labelledby="s8">
              <h2 id="s8" class="h2">App y calendario</h2>
              <div class="instalar">
                <div class="logo-app">N</div>
                <span class="instalar-txt"><span style="font-size: 14px; font-weight: 600">Instalar NeuroAlivio como app</span><span class="hint">En Android: menú del navegador › Instalar app. En iPhone (Safari): Compartir › Agregar a pantalla de inicio.</span></span>
                <button type="button" class="btn" (click)="alternarQr()">{{ qr() ? 'Ocultar código QR' : 'Mostrar código QR' }}</button>
                @if (qr(); as img) { <img class="qr" [src]="img" alt="Código QR para abrir NeuroAlivio" width="160" height="160" /> }
              </div>
              <app-fila-interruptor titulo="Notificaciones en el teléfono" ayuda="Aviso de la próxima hora, confirmaciones y banderas rojas." [sinEfecto]="true"
                [activo]="c.notificacionesPush" [deshabilitado]="!puedeEditar()" (cambio)="fijar('notificacionesPush', $event)" />
              <app-fila-interruptor titulo="Trabajar sin conexión" ayuda="Registra sesiones sin señal; se sincronizan al volver la conexión."
                [activo]="c.trabajoSinConexion" [deshabilitado]="!puedeEditar()" (cambio)="fijar('trabajoSinConexion', $event)" />
              <app-fila-interruptor titulo="Sincronizar agenda con el calendario" ayuda="Cada hora agendada, movida o cancelada se refleja en el teléfono."
                [activo]="c.sincronizarCalendario" [deshabilitado]="!puedeEditar()" (cambio)="fijar('sincronizarCalendario', $event)" />
              <div class="grid">
                <label class="fl">Calendario conectado
                  <select class="inp" [disabled]="!puedeEditar()" (change)="fijar('calendariosConectados', [$any($event.target).value])">
                    @for (o of calendarios; track o.v) { <option [value]="o.v" [selected]="calendarioActual() === o.v">{{ o.t }}</option> }
                  </select>
                </label>
                <label class="fl">Qué ve el calendario
                  <select class="inp" [disabled]="!puedeEditar()" (change)="fijar('privacidadCalendario', $any($event.target).value)">
                    @for (o of privacidades; track o.v) { <option [value]="o.v" [selected]="c.privacidadCalendario === o.v">{{ o.t }}</option> }
                  </select>
                </label>
              </div>
              <div class="reco"><strong>Recomendado:</strong> mostrar solo tipo de hora e iniciales en el calendario del teléfono. Las notificaciones push en iPhone funcionan solo si la app está instalada en la pantalla de inicio.</div>
            </section>

            <section id="datos" class="card" aria-labelledby="s7">
              <h2 id="s7" class="h2">Seguridad y datos</h2>
              <app-fila-interruptor titulo="Verificación en dos pasos" ayuda="Código al celular al iniciar sesión."
                [activo]="c.verificacionDosPasos" [deshabilitado]="!puedeEditar()" (cambio)="fijar('verificacionDosPasos', $event)" />
              <app-fila-interruptor titulo="Cerrar sesión por inactividad" [ayuda]="'Después de ' + c.cierreInactividadMin + ' minutos sin uso.'">
                <input class="inp min" type="number" min="1" max="240" aria-label="Minutos de inactividad" [disabled]="!puedeEditar()" [value]="c.cierreInactividadMin"
                  (input)="fijar('cierreInactividadMin', +$any($event.target).value)" />
              </app-fila-interruptor>
              <app-fila-interruptor titulo="Registro de accesos a fichas" ayuda="Guarda quién abrió o modificó cada ficha y cuándo." [sinEfecto]="true" [activo]="true" [deshabilitado]="true" />
              <div class="grid">
                <label class="fl">Conservación de fichas
                  <select class="inp" [disabled]="!puedeEditar()" (change)="fijarNum('conservacionFichasAnios', $any($event.target).value)">
                    @for (o of ops('conservacionFichasAnios', [15, 20, 25, 30], ' años desde la última atención'); track o.v) { <option [value]="o.v" [selected]="c.conservacionFichasAnios === o.v">{{ o.t }}</option> }
                  </select>
                  <span class="hint">Plazo mínimo del reglamento de fichas clínicas (15 años). Las fichas no se borran, se archivan.</span>
                </label>
                <label class="fl">Respaldo
                  <select class="inp" [disabled]="!puedeEditar()" (change)="fijar('respaldo', $any($event.target).value)">
                    @for (o of respaldos; track o.v) { <option [value]="o.v" [selected]="c.respaldo === o.v">{{ o.t }}</option> }
                  </select>
                </label>
              </div>
              <div class="chips" style="gap: 10px">
                <button type="button" class="btn" aria-disabled="true" title="Aún sin efecto">Ver registro de accesos</button>
                <button type="button" class="btn" aria-disabled="true" title="Aún sin efecto">Exportar todos los datos</button>
              </div>
              <div class="reco"><strong>Importante:</strong> la ficha clínica es confidencial (Ley 20.584). Esto es una referencia de diseño; antes de usar el sistema con pacientes reales, conviene validar hosting, respaldos y consentimientos con alguien que conozca la normativa.</div>
            </section>
          </div>
        </div>
      }
    </div>
  `,
  styles: `
    :host { display: block; box-sizing: border-box; padding: 32px clamp(16px, 3vw, 40px); font-family: Inter, system-ui, sans-serif; color: #17211f; }
    .pagina { max-width: 1160px; margin: 0 auto; display: flex; flex-direction: column; gap: 20px; }
    .cab { display: flex; flex-wrap: wrap; gap: 14px; justify-content: space-between; align-items: flex-end; }
    .cab-txt { display: flex; flex-direction: column; gap: 4px; }
    h1 { margin: 0; font-family: var(--na-fuente-titulo); font-size: 28px; }
    .sub { font-size: 14px; color: #56635f; }
    .error { background: var(--na-error-bg); color: var(--na-error-fg); padding: 8px 12px 8px 28px; border-radius: 10px; margin: 0; }
    .ok { background: #e3f1ef; color: #0a4f49; padding: 8px 12px; border-radius: 10px; margin: 0; }
    .cuerpo { display: flex; flex-direction: column; gap: 20px; }
    .secciones { min-width: 0; display: flex; flex-direction: column; gap: 20px; }
    .snbar { position: sticky; top: 12px; z-index: 5; display: flex; gap: 4px; overflow-x: auto; padding: 8px; background: rgba(255, 255, 255, 0.96);
      border: 1px solid #e1e6e4; border-radius: 14px; box-shadow: 0 6px 18px rgba(23, 33, 31, 0.06); scrollbar-width: none; }
    .snbar::-webkit-scrollbar { display: none; }
    .sn { display: inline-flex; align-items: center; flex-shrink: 0; white-space: nowrap; min-height: 40px; padding: 0 12px; border-radius: 999px; color: #2e3a37;
      font-size: 13px; font-weight: 600; text-decoration: none; border: 1px solid transparent; }
    .sn:hover { background: #e3f1ef; color: #0a4f49; border-color: #bfdcd8; }
    .card { background: #fff; border: 1px solid #e1e6e4; border-radius: 16px; padding: 24px; display: flex; flex-direction: column; gap: 18px; scroll-margin-top: 110px; }
    .h2 { margin: 0; font-family: var(--na-fuente-titulo); font-size: 18px; }
    .fl { display: flex; flex-direction: column; gap: 6px; font-size: 13px; font-weight: 600; }
    .inp { min-height: 44px; width: 100%; box-sizing: border-box; padding: 0 12px; border: 1px solid #d3dad7; border-radius: 10px; font: inherit; font-size: 14px; font-weight: 400; color: #17211f; background: #fff; }
    .inp.min { width: 88px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px; }
    .hint { font-size: 12px; color: #56635f; font-weight: 400; line-height: 1.45; }
    .reco { background: #f3f8f7; border-radius: 12px; padding: 12px 14px; font-size: 13px; line-height: 1.5; color: #0a4f49; }
    .scroll { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; font-size: 14px; }
    .th { padding: 8px 6px; font-weight: 600; border-bottom: 1px solid #e1e6e4; text-align: left; color: #56635f; font-size: 12px; }
    .td { padding: 10px 6px; border-bottom: 1px solid #edf1ef; vertical-align: middle; }
    .btn { display: inline-flex; align-items: center; justify-content: center; min-height: 44px; padding: 0 16px; border-radius: 10px; border: 1px solid #d3dad7; background: #fff; color: #17211f; font: inherit; font-size: 14px; font-weight: 600; text-decoration: none; cursor: pointer; }
    .btn[aria-disabled='true'] { cursor: not-allowed; }
    .btn.guardar { background: #0f6b63; color: #fff; border-color: #0f6b63; }
    .fila-t { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; }
    .logo-fila { display: flex; gap: 16px; align-items: center; flex-wrap: wrap; }
    .logo { width: 72px; height: 72px; border-radius: 16px; background: #0f6b63; color: #fff; display: flex; align-items: center; justify-content: center; font-family: var(--na-fuente-titulo); font-size: 28px; font-weight: 700; }
    .logo-txt { display: flex; flex-direction: column; gap: 6px; }
    .pill { padding: 3px 9px; border-radius: 999px; font-size: 12px; font-weight: 600; background: #dcfce7; color: #166534; }
    .pill.ver { background: #eef2ff; color: #3730a3; }
    .pill.no { background: #f1f4f2; color: #56635f; }
    .pill.rol { background: #e3f1ef; color: #0a4f49; }
    .persona { display: flex; align-items: center; gap: 12px; padding: 12px; border: 1px solid #edf1ef; border-radius: 12px; }
    .persona-txt { display: flex; flex-direction: column; flex: 1; }
    .avatar { width: 36px; height: 36px; border-radius: 50%; background: #e3f1ef; color: #0a4f49; display: inline-flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 600; }
    .chips { display: flex; flex-wrap: wrap; gap: 6px; }
    .dia { min-width: 52px; min-height: 44px; border-radius: 10px; border: 1px solid #d3dad7; background: #fff; color: #56635f; font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; }
    .dia.on { border-color: #0f6b63; background: #e3f1ef; color: #0a4f49; }
    .prog { min-height: 44px; padding: 0 14px; border-radius: 999px; border: 1px solid #d3dad7; background: #fff; color: #56635f; font: inherit; font-size: 13px; font-weight: 700; cursor: pointer; }
    .prog.on { border-color: var(--fg); background: var(--bg); color: var(--fg); }
    .instalar { display: flex; gap: 14px; align-items: center; flex-wrap: wrap; padding: 14px; border: 1px solid #edf1ef; border-radius: 12px; }
    .logo-app { width: 52px; height: 52px; border-radius: 14px; background: #0f6b63; color: #fff; display: flex; align-items: center; justify-content: center; font-family: var(--na-fuente-titulo); font-weight: 700; font-size: 22px; flex-shrink: 0; }
    .instalar-txt { display: flex; flex-direction: column; gap: 2px; flex: 1 1 240px; }
    .qr { flex-basis: 100%; width: 160px; height: 160px; }
    /* Responsivo: los contenedores flex no deben crecer por el ancho mínimo de sus tablas. */
    :host { max-width: 100vw; }
    .pagina, .cuerpo, .secciones, .card, .cab, .cab-txt { min-width: 0; max-width: 100%; }
    .scroll { max-width: 100%; }
    .snbar { max-width: 100%; box-sizing: border-box; }
    @media (max-width: 1024px) {
      .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    @media (max-width: 600px) {
      /* Tablas → tarjetas apiladas */
      .t-permisos, .t-umbrales { min-width: 0 !important; }
      .t-permisos thead, .t-umbrales thead { display: none; }
      .t-permisos, .t-permisos tbody, .t-permisos tr, .t-permisos td,
      .t-umbrales, .t-umbrales tbody, .t-umbrales tr, .t-umbrales td { display: block; width: auto !important; }
      .t-permisos tr, .t-umbrales tr { border: 1px solid #edf1ef; border-radius: 12px; padding: 10px 12px; margin-bottom: 10px; }
      .t-permisos .td, .t-umbrales .td { border-bottom: 0; padding: 4px 0; }
      .t-permisos td[data-label] { display: flex; justify-content: space-between; align-items: center; gap: 10px; }
      .t-permisos td[data-label]::before { content: attr(data-label); font-size: 12px; font-weight: 600; color: #56635f; }
      :host { padding: 20px 16px; }
      h1 { font-size: 24px; }
      .card { padding: 16px; gap: 16px; }
      .grid { grid-template-columns: minmax(0, 1fr); }
      .cab { align-items: stretch; }
      .cab > .btn, .cab .btn.guardar { width: 100%; }
      .fila-t { align-items: stretch; }
      .persona { flex-wrap: wrap; }
      .dia { flex: 1 1 calc(25% - 6px); min-width: 0; }
      .btn { width: 100%; }
      .logo-fila .btn { width: auto; }
      .instalar .btn { width: 100%; }
      .inp.min { width: 100%; }
      .qr { width: 140px; height: 140px; }
    }
  `,
})
export class ConfiguracionPageComponent implements OnInit {
  protected readonly store = inject(ConfiguracionStore);
  private readonly auth = inject(AuthStore);

  protected readonly secciones = SECCIONES;
  protected readonly dias = DIAS;
  protected readonly programas = PROGRAMAS;
  protected readonly umbrales = UMBRALES;
  protected readonly roles = ROLES;
  protected readonly etiquetasPermisos = ['Agenda', 'Ficha y sesiones', 'Reportes', 'Configuración'];
  protected readonly modalidades: Op[] = [
    { v: 'ConsultaYDomicilio', t: 'Consulta y domicilio' },
    { v: 'SoloConsulta', t: 'Solo consulta' },
    { v: 'SoloDomicilio', t: 'Solo domicilio' },
  ];
  protected readonly reevaluaciones: Op[] = [
    { v: 'InicioSemana6Semana12', t: 'Inicio, semana 6 y semana 12' },
    { v: 'InicioSemana12', t: 'Inicio y semana 12' },
  ];
  protected readonly acciones: Op[] = [
    { v: 'SugerirMantener', t: 'Sugerir mantener dosificación' },
    { v: 'SoloAvisar', t: 'Solo avisar' },
  ];
  protected readonly calendarios: Op[] = [
    { v: 'Google', t: 'Google Calendar' },
    { v: 'ICloud', t: 'Calendario de iPhone (iCal)' },
    { v: 'Outlook', t: 'Outlook' },
  ];
  protected readonly privacidades: Op[] = [
    { v: 'TipoEIniciales', t: 'Tipo de hora e iniciales' },
    { v: 'SoloAtencion', t: 'Solo «Atención NeuroAlivio»' },
    { v: 'NombreCompleto', t: 'Nombre completo' },
  ];
  protected readonly respaldos: Op[] = [
    { v: 'Diario', t: 'Diario, automático' },
    { v: 'Semanal', t: 'Semanal' },
  ];

  protected readonly usuario = this.auth.usuario;
  protected readonly puedeEditar = computed(() => this.usuario()?.rol === Rol.Administrador);
  protected readonly borrador = signal<Configuracion | null>(null);
  protected readonly diasActivos = signal<Set<string>>(new Set());
  protected readonly inicio = signal('08:00');
  protected readonly fin = signal('19:00');
  protected readonly qr = signal<string | null>(null);

  protected readonly iniciales = computed(() => {
    const p = (this.usuario()?.nombre ?? '').split(/\s+/).filter(Boolean);
    return ((p[0]?.[0] ?? '') + ((p.length >= 3 ? p[2] : p[1])?.[0] ?? '')).toUpperCase();
  });
  protected readonly rolEtiqueta = computed(() => {
    switch (this.usuario()?.rol) {
      case Rol.Administrador: return 'Administradora';
      case Rol.Kinesiologo: return 'Kinesióloga';
      default: return 'Recepción';
    }
  });

  ngOnInit(): void {
    void this.store.cargar().then(() => {
      const c = this.store.config();
      this.borrador.set(c);
      this.sincronizarHorario(c);
    });
  }

  private sincronizarHorario(c: Configuracion | null): void {
    if (!c) return;
    this.diasActivos.set(new Set(c.horario.map((h) => h.dia)));
    if (c.horario[0]) {
      this.inicio.set(c.horario[0].apertura);
      this.fin.set(c.horario[0].cierre);
    }
  }

  /** Opciones numéricas en el orden del mockup; añade el valor actual si no está. */
  protected ops(k: Clave, base: number[], sufijo: string): Op[] {
    const actual = this.borrador()?.[k] as number | undefined;
    const lista = actual !== undefined && !base.includes(actual) ? [...base, actual] : base;
    return lista.map((v) => ({ v, t: `${v}${sufijo}` }));
  }

  protected opsEntre(): Op[] {
    const actual = this.borrador()?.tiempoEntrePacientesMin;
    const base = [15, 10, 0];
    const lista = actual !== undefined && !base.includes(actual) ? [...base, actual] : base;
    return lista.map((v) => ({ v, t: v === 0 ? 'Sin espacio' : `${v} min` }));
  }

  protected calendarioActual(): string {
    return this.borrador()?.calendariosConectados.at(0) ?? 'Google';
  }

  protected ir(e: Event, id: string): void {
    e.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  protected fijar(k: Clave, v: unknown): void {
    if (!this.puedeEditar()) return;
    this.borrador.update((c) => (c ? { ...c, [k]: v } : c));
  }

  protected fijarTexto(k: Clave, v: string): void {
    this.fijar(k, v.trim() === '' ? null : v);
  }

  protected fijarNum(k: Clave, v: string): void {
    this.fijar(k, Number(v));
  }

  protected alternarPrograma(p: string): void {
    const c = this.borrador();
    if (!c || !this.puedeEditar()) return;
    const ya = c.programasHabilitados.includes(p);
    this.fijar('programasHabilitados', ya ? c.programasHabilitados.filter((x) => x !== p) : [...c.programasHabilitados, p]);
  }

  private reconstruirHorario(): void {
    const activos = this.diasActivos();
    this.fijar(
      'horario',
      DIAS.filter((d) => activos.has(d.clave)).map((d) => ({ dia: d.clave, apertura: this.inicio(), cierre: this.fin() })),
    );
  }

  protected alternarDia(clave: string): void {
    if (!this.puedeEditar()) return;
    const s = new Set(this.diasActivos());
    if (s.has(clave)) s.delete(clave);
    else s.add(clave);
    this.diasActivos.set(s);
    this.reconstruirHorario();
  }

  protected fijarHora(cual: 'inicio' | 'fin', v: string): void {
    if (!v) return;
    (cual === 'inicio' ? this.inicio : this.fin).set(v);
    this.reconstruirHorario();
  }

  private valorUmbral(clave: string): number {
    return this.borrador()?.umbrales.find((u) => u.clave === clave)?.valor ?? 0;
  }

  protected formatoUmbral(f: FilaUmbral): string {
    return f.formato(f.claves.map((k) => this.valorUmbral(k)));
  }

  protected async cambiarUmbral(f: FilaUmbral, e: Event): Promise<void> {
    const el = e.target as HTMLInputElement;
    const nums = (el.value.match(/\d+(?:[.,]\d+)?/g) ?? []).map((n) => Number(n.replace(',', '.')));
    if (nums.length < f.claves.length) {
      el.value = this.formatoUmbral(f);
      return;
    }
    for (const [i, clave] of f.claves.entries()) {
      await this.store.actualizarUmbral(clave, nums[i]);
      this.borrador.update((c) => (c ? { ...c, umbrales: c.umbrales.map((u) => (u.clave === clave ? { ...u, valor: nums[i] } : u)) } : c));
    }
    el.value = this.formatoUmbral(f);
  }

  protected async alternarQr(): Promise<void> {
    if (this.qr()) {
      this.qr.set(null);
      return;
    }
    this.qr.set(await QRCode.toDataURL(window.location.origin, { margin: 1, width: 160 }));
  }

  protected async guardar(): Promise<void> {
    const c = this.borrador();
    if (c) {
      await this.store.guardar(c);
      const nueva = this.store.config() ?? c;
      this.borrador.set(nueva);
      this.sincronizarHorario(nueva);
    }
  }
}
