import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { ConfiguracionStore, AuthStore } from '@application/state';
import { Configuracion, Rol } from '@domain/index';
import { ButtonComponent } from '../../shared/button.component';
import { CardComponent } from '../../shared/card.component';
import { SwitchComponent } from '../../shared/switch.component';

type Clave = keyof Configuracion;
type Campo =
  | { k: Clave; t: string; tipo: 'texto' | 'numero' | 'bool' }
  | { k: Clave; t: string; tipo: 'lista'; op: { v: string; t: string }[] };
interface Seccion {
  titulo: string;
  campos: Campo[];
}

const SECCIONES: Seccion[] = [
  {
    titulo: 'Consulta',
    campos: [
      { k: 'nombre', t: 'Nombre de la consulta', tipo: 'texto' },
      { k: 'profesionalResponsable', t: 'Profesional responsable', tipo: 'texto' },
      { k: 'registroSuperintendenciaSalud', t: 'Registro Superintendencia de Salud', tipo: 'texto' },
      { k: 'telefono', t: 'Teléfono', tipo: 'texto' },
      { k: 'direccion', t: 'Dirección', tipo: 'texto' },
      {
        k: 'modalidad', t: 'Modalidad de atención', tipo: 'lista',
        op: [
          { v: 'ConsultaYDomicilio', t: 'Consulta y domicilio' },
          { v: 'SoloConsulta', t: 'Solo consulta' },
          { v: 'SoloDomicilio', t: 'Solo domicilio' },
        ],
      },
    ],
  },
  {
    titulo: 'Agenda',
    campos: [
      { k: 'duracionSesionSupervisadaMin', t: 'Sesión supervisada (min)', tipo: 'numero' },
      { k: 'duracionReevaluacionMin', t: 'Reevaluación (min)', tipo: 'numero' },
      { k: 'duracionEvaluacionIngresoMin', t: 'Evaluación de ingreso (min)', tipo: 'numero' },
      { k: 'tiempoEntrePacientesMin', t: 'Tiempo entre pacientes (min) (aún sin efecto)', tipo: 'numero' },
      { k: 'sesionesPorSemanaPorDefecto', t: 'Sesiones por semana (por defecto)', tipo: 'numero' },
    ],
  },
  {
    titulo: 'Programa clínico',
    campos: [
      { k: 'duracionCicloSemanas', t: 'Duración del ciclo (semanas)', tipo: 'numero' },
      {
        k: 'reevaluacion', t: 'Plan de reevaluación', tipo: 'lista',
        op: [
          { v: 'InicioSemana6Semana12', t: 'Inicio, semana 6 y semana 12' },
          { v: 'InicioSemana12', t: 'Inicio y semana 12' },
        ],
      },
      {
        k: 'accionBajaAdherencia', t: 'Si la adherencia baja de la meta', tipo: 'lista',
        op: [
          { v: 'SugerirMantener', t: 'Sugerir mantener dosificación' },
          { v: 'SoloAvisar', t: 'Solo avisar' },
        ],
      },
      { k: 'componenteEHabilitado', t: 'Componente E (riesgo de caídas)', tipo: 'bool' },
      { k: 'isometricosHabilitados', t: 'Isométricos (tendinopatía)', tipo: 'bool' },
      { k: 'atencionDomicilio', t: 'Atención a domicilio (aún sin efecto)', tipo: 'bool' },
    ],
  },
  {
    titulo: 'Notificaciones',
    campos: [
      { k: 'recordatorioPaciente', t: 'Recordatorio al paciente (aún sin efecto)', tipo: 'bool' },
      { k: 'copiarRecordatorioCuidador', t: 'Copiar recordatorio al cuidador (aún sin efecto)', tipo: 'bool' },
      { k: 'alertaBanderaRoja', t: 'Alerta por bandera roja (aún sin efecto)', tipo: 'bool' },
      { k: 'avisoAdherenciaBajaMeta', t: 'Aviso de adherencia bajo la meta (aún sin efecto)', tipo: 'bool' },
      { k: 'resumenSemanal', t: 'Resumen semanal (aún sin efecto)', tipo: 'bool' },
      { k: 'reporteMensualMedico', t: 'Reporte mensual al médico (aún sin efecto)', tipo: 'bool' },
    ],
  },
  {
    titulo: 'App y calendario',
    campos: [
      { k: 'notificacionesPush', t: 'Notificaciones push (aún sin efecto)', tipo: 'bool' },
      { k: 'trabajoSinConexion', t: 'Trabajo sin conexión', tipo: 'bool' },
      { k: 'sincronizarCalendario', t: 'Sincronizar calendario', tipo: 'bool' },
      {
        k: 'privacidadCalendario', t: 'Privacidad en el calendario', tipo: 'lista',
        op: [
          { v: 'TipoEIniciales', t: 'Tipo de cita e iniciales' },
          { v: 'SoloAtencion', t: 'Solo «Atención»' },
          { v: 'NombreCompleto', t: 'Nombre completo' },
        ],
      },
    ],
  },
  {
    titulo: 'Seguridad y datos',
    campos: [
      { k: 'verificacionDosPasos', t: 'Verificación en dos pasos', tipo: 'bool' },
      { k: 'cierreInactividadMin', t: 'Cierre por inactividad (min)', tipo: 'numero' },
      { k: 'conservacionFichasAnios', t: 'Conservación de fichas (años, mínimo 15)', tipo: 'numero' },
      {
        k: 'respaldo', t: 'Respaldo', tipo: 'lista',
        op: [
          { v: 'Diario', t: 'Diario' },
          { v: 'Semanal', t: 'Semanal' },
        ],
      },
    ],
  },
];

@Component({
  selector: 'app-configuracion-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ButtonComponent, CardComponent, SwitchComponent],
  template: `
    <section class="na-pagina">
      <h1>Configuración</h1>
      <p class="sec">Los ajustes marcados «aún sin efecto» se guardan, pero todavía no los aplica el sistema (requieren un canal de envío de mensajes u otra integración).</p>
      @if (!puedeEditar()) { <p class="sec">Solo el administrador puede modificar la configuración.</p> }
      @if (store.cargando()) { <p>Cargando…</p> }
      @if (store.errores().length) {
        <ul class="error" role="alert">@for (m of store.errores(); track $index) { <li>{{ m }}</li> }</ul>
      }
      @if (store.guardado()) { <p class="ok" role="status">Cambios guardados.</p> }

      @if (borrador(); as c) {
        @for (s of secciones; track s.titulo) {
          <app-card [titulo]="s.titulo" class="bloque">
            @for (f of s.campos; track f.k) {
              <div class="fila">
                @switch (f.tipo) {
                  @case ('bool') {
                    <span>{{ f.t }}</span>
                    <app-switch [activo]="!!valor(f.k)" [etiqueta]="f.t" (cambio)="fijar(f.k, $event)" />
                  }
                  @case ('lista') {
                    <label class="na-campo">{{ f.t }}
                      <select [disabled]="!puedeEditar()" (change)="fijar(f.k, $any($event.target).value)">
                        @for (o of opciones(f); track o.v) {
                          <option [value]="o.v" [selected]="valor(f.k) === o.v">{{ o.t }}</option>
                        }
                      </select>
                    </label>
                  }
                  @default {
                    <label class="na-campo">{{ f.t }}
                      <input [disabled]="!puedeEditar()" [type]="f.tipo === 'numero' ? 'number' : 'text'"
                        [value]="valor(f.k) ?? ''" (input)="fijarTexto(f.k, $any($event.target).value, f.tipo === 'numero')" />
                    </label>
                  }
                }
              </div>
            }
          </app-card>
        }

        <app-card titulo="Programas habilitados" class="bloque">
          <div class="chips">
            @for (p of programas; track p) {
              <label class="check">
                <input type="checkbox" [disabled]="!puedeEditar()" [checked]="c.programasHabilitados.includes(p)" (change)="alternarPrograma(p)" /> {{ p }}
              </label>
            }
          </div>
        </app-card>

        <app-card titulo="Horario de atención" class="bloque">
          @for (h of c.horario; track h.dia) {
            <div class="fila">
              <span>{{ dias[h.dia] ?? h.dia }}</span>
              <span>{{ h.apertura }} – {{ h.cierre }}</span>
            </div>
          }
        </app-card>

        <app-card titulo="Umbrales de alerta" class="bloque">
          @for (u of c.umbrales; track u.clave) {
            <div class="fila">
              <label class="na-campo">{{ u.descripcion }}
                <input type="number" step="any" [disabled]="!puedeEditar()" [value]="u.valor"
                  (change)="store.actualizarUmbral(u.clave, +$any($event.target).value)" />
              </label>
            </div>
          }
        </app-card>

        @if (puedeEditar()) {
          <app-button (click)="guardar()">Guardar cambios</app-button>
        }
      }
    </section>
  `,
  styles: `
    .sec { color: var(--na-texto-sec); }
    .error { background: var(--na-error-bg); color: var(--na-error-fg); padding: 8px 12px 8px 28px; border-radius: var(--na-radio); }
    .ok { background: var(--na-verde-claro); color: var(--na-verde-oscuro); padding: 8px 12px; border-radius: var(--na-radio); }
    .bloque { margin-bottom: 16px; }
    .fila { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 4px 0; }
    .fila .na-campo { flex: 1; margin-bottom: 4px; }
    select { padding: 8px 12px; border: 1px solid var(--na-borde-fuerte); border-radius: var(--na-radio); background: var(--na-superficie); }
    .chips { display: flex; gap: 16px; flex-wrap: wrap; }
    .check { display: flex; align-items: center; gap: 8px; min-height: var(--na-control-alto); }
    .check input { min-height: 0; width: 20px; height: 20px; }
  `,
})
export class ConfiguracionPageComponent implements OnInit {
  protected readonly store = inject(ConfiguracionStore);
  private readonly auth = inject(AuthStore);

  protected readonly secciones = SECCIONES;
  protected readonly programas = ['A', 'B', 'C1', 'C2', 'D'];
  protected readonly dias: Record<string, string | undefined> = {
    Monday: 'Lunes', Tuesday: 'Martes', Wednesday: 'Miércoles', Thursday: 'Jueves',
    Friday: 'Viernes', Saturday: 'Sábado', Sunday: 'Domingo',
  };
  protected readonly puedeEditar = computed(() => this.auth.usuario()?.rol === Rol.Administrador);
  protected readonly borrador = signal<Configuracion | null>(null);

  ngOnInit(): void {
    void this.store.cargar().then(() => this.borrador.set(this.store.config()));
  }

  protected opciones(f: Campo): { v: string; t: string }[] {
    return f.tipo === 'lista' ? f.op : [];
  }

  protected valor(k: Clave): unknown {
    return this.borrador()?.[k];
  }

  protected fijar(k: Clave, v: unknown): void {
    if (!this.puedeEditar()) return;
    this.borrador.update((c) => (c ? { ...c, [k]: v } : c));
  }

  protected fijarTexto(k: Clave, v: string, numero: boolean): void {
    this.fijar(k, numero ? Number(v) : v.trim() === '' ? null : v);
  }

  protected alternarPrograma(p: string): void {
    const c = this.borrador();
    if (!c || !this.puedeEditar()) return;
    const ya = c.programasHabilitados.includes(p);
    this.fijar('programasHabilitados', ya ? c.programasHabilitados.filter((x) => x !== p) : [...c.programasHabilitados, p]);
  }

  protected async guardar(): Promise<void> {
    const c = this.borrador();
    if (c) {
      await this.store.guardar(c);
      this.borrador.set(this.store.config() ?? c);
    }
  }
}
