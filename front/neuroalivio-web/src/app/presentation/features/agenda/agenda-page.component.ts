import { ChangeDetectionStrategy, Component, OnInit, effect, inject, signal, untracked } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AgendaStore, AuthStore, ConfiguracionStore } from '@application/state';
import { Cita, EstadoConfirmacion, Rol, TipoCita } from '@domain/index';
import { ButtonComponent } from '../../shared/button.component';
import { CardComponent } from '../../shared/card.component';
import { ChipComponent } from '../../shared/chip.component';

const TIPOS: { valor: TipoCita; texto: string }[] = [
  { valor: TipoCita.SesionSupervisada, texto: 'Sesión supervisada' },
  { valor: TipoCita.Reevaluacion, texto: 'Reevaluación' },
  { valor: TipoCita.EvaluacionIngreso, texto: 'Evaluación de ingreso' },
  { valor: TipoCita.Bloqueo, texto: 'Bloqueo' },
];
const TEXTO_TIPO = Object.fromEntries(TIPOS.map((t) => [t.valor, t.texto]));

@Component({
  selector: 'app-agenda-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, RouterLink, DatePipe, ButtonComponent, CardComponent, ChipComponent],
  template: `
    <section class="na-pagina">
      <header class="cab">
        <h1>Agenda</h1>
        <div class="nav">
          <app-button variante="secundario" (click)="store.moverSemanas(-1)">← Anterior</app-button>
          <app-button variante="secundario" (click)="store.cargarSemana(hoy)">Hoy</app-button>
          <app-button variante="secundario" (click)="store.moverSemanas(1)">Siguiente →</app-button>
        </div>
      </header>
      @if (store.error(); as e) { <p class="error" role="alert">{{ e }}</p> }

      <div class="semana">
        @for (d of store.dias(); track d.fecha.getTime()) {
          <app-card>
            <h2>{{ d.fecha | date: 'EEE d MMM' }}</h2>
            @if (d.citas.length === 0) { <p class="sec">Sin citas</p> }
            @for (c of d.citas; track c.id) {
              <div class="cita" [class.cancelada]="c.confirmacion === 'Cancelada'">
                <div>
                  <strong>{{ c.inicio | date: 'HH:mm' }}–{{ c.fin | date: 'HH:mm' }}</strong>
                  <span class="sec"> {{ textoTipo(c.tipo) }}</span>
                </div>
                <div>
                  @if (c.pacienteId && esClinico()) {
                    <a [routerLink]="['/pacientes', c.pacienteId]">{{ c.pacienteNombre }}</a>
                  } @else {
                    {{ c.pacienteNombre ?? c.iniciales ?? 'Bloqueo' }}
                  }
                  @if (c.programa) { <app-chip>{{ c.programa }} · sem. {{ c.semana }}/{{ c.duracionCiclo }}</app-chip> }
                  @if (c.repite) { <app-chip>↻ semanal</app-chip> }
                </div>
                @if (c.tipo !== 'Bloqueo') {
                  <select [attr.aria-label]="'Confirmación'" [value]="c.confirmacion" (change)="cambiar(c.id, $any($event.target).value)">
                    @for (e of estados; track e.valor) { <option [value]="e.valor">{{ e.texto }}</option> }
                  </select>
                }
              </div>
            }
          </app-card>
        }
      </div>

      <div class="dos">
        <app-card titulo="Nueva cita">
          <form [formGroup]="form" (ngSubmit)="crear()">
            <div class="rejilla">
              <label class="na-campo">Tipo
                <select formControlName="tipo" (change)="ajustarDuracion()">
                  @for (t of tipos; track t.valor) { <option [value]="t.valor">{{ t.texto }}</option> }
                </select>
              </label>
              @if (form.controls.tipo.value !== 'Bloqueo') {
                <label class="na-campo">Paciente
                  <select formControlName="pacienteId">
                    <option value="">— elegir —</option>
                    @for (p of store.pacientes(); track p.id) { <option [value]="p.id">{{ p.nombre }}</option> }
                  </select>
                </label>
              }
              <label class="na-campo">Fecha<input type="date" formControlName="fecha" /></label>
              <label class="na-campo">Hora<input type="time" formControlName="hora" /></label>
              <label class="na-campo">Duración (min)<input type="number" min="5" step="5" formControlName="duracion" /></label>
            </div>
            <label class="check"><input type="checkbox" formControlName="repetir" /> Repetir semanalmente hasta el fin del ciclo</label>
            <label class="check"><input type="checkbox" formControlName="whatsapp" /> Recordatorio por WhatsApp</label>
            <label class="check"><input type="checkbox" formControlName="cuidador" /> Avisar al cuidador</label>
            @if (store.erroresCita().length) {
              <ul class="error" role="alert">
                @for (m of store.erroresCita(); track $index) { <li>{{ m }}</li> }
              </ul>
            }
            <app-button tipo="submit">Agendar</app-button>
          </form>
        </app-card>

        <app-card titulo="Calendario del teléfono">
          <p class="sec">Suscribe esta URL personal en Google Calendar, Outlook o el calendario del teléfono. Solo incluye el tipo de cita y las iniciales del paciente; nunca datos clínicos.</p>
          @if (store.urlIcal(); as url) {
            <input class="url" readonly [value]="url" aria-label="URL de suscripción" (focus)="$any($event.target).select()" />
            <div class="nav">
              <app-button variante="secundario" (click)="copiar(url)">{{ copiado() ? 'Copiada' : 'Copiar' }}</app-button>
              <app-button variante="secundario" (click)="store.rotarUrlIcal()">Generar URL nueva</app-button>
            </div>
            <p class="sec">Al generar una URL nueva, la anterior deja de funcionar.</p>
          } @else {
            <app-button variante="secundario" (click)="store.cargarUrlIcal()">Mostrar mi URL</app-button>
          }
        </app-card>
      </div>
    </section>
  `,
  styles: `
    .cab { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; }
    .nav { display: flex; gap: 8px; flex-wrap: wrap; }
    .semana { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 12px; margin: 12px 0 16px; }
    .semana h2 { text-transform: capitalize; }
    .cita { display: grid; gap: 4px; padding: 8px 0; border-top: 1px solid var(--na-borde); }
    .cita.cancelada { opacity: 0.55; text-decoration: line-through; }
    .sec { color: var(--na-texto-sec); font-size: 0.9rem; }
    .error { background: var(--na-error-bg); color: var(--na-error-fg); padding: 8px 12px 8px 28px; border-radius: var(--na-radio); }
    .dos { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 16px; }
    .rejilla { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 4px 12px; }
    .check { display: flex; align-items: center; gap: 10px; min-height: var(--na-control-alto); }
    .check input { min-height: 0; width: 20px; height: 20px; }
    select { padding: 8px 12px; border: 1px solid var(--na-borde-fuerte); border-radius: var(--na-radio); background: var(--na-superficie); }
    .url { width: 100%; padding: 0 12px; border: 1px solid var(--na-borde-fuerte); border-radius: var(--na-radio); margin: 8px 0; }
    a { color: var(--na-verde); }
  `,
})
export class AgendaPageComponent implements OnInit {
  protected readonly store = inject(AgendaStore);
  private readonly auth = inject(AuthStore);
  private readonly config = inject(ConfiguracionStore);
  private readonly fb = inject(FormBuilder).nonNullable;

  protected readonly hoy = new Date();
  protected readonly tipos = TIPOS;
  protected readonly estados = Object.values(EstadoConfirmacion).map((valor) => ({
    valor,
    texto: { Pendiente: 'Pendiente', Confirmada: 'Confirmada', Cancelada: 'Cancelada', Asistio: 'Asistió', NoAsistio: 'No asistió' }[valor],
  }));
  protected readonly copiado = signal(false);

  protected readonly form = this.fb.group({
    tipo: TipoCita.SesionSupervisada as string,
    pacienteId: '',
    fecha: new Date().toLocaleDateString('sv-SE'),
    hora: '09:00',
    duracion: 60,
    repetir: false,
    whatsapp: false,
    cuidador: false,
  });

  constructor() {
    // La configuración se carga en el layout: al llegar, se aplica la duración por defecto del tipo elegido.
    effect(() => {
      if (this.config.config()) untracked(() => this.ajustarDuracion());
    });
  }

  protected esClinico(): boolean {
    const r = this.auth.usuario()?.rol;
    return r === Rol.Administrador || r === Rol.Kinesiologo;
  }

  protected textoTipo(t: string): string {
    return TEXTO_TIPO[t] ?? t;
  }

  ngOnInit(): void {
    void this.store.cargarSemana();
    void this.store.cargarPacientes();
    this.ajustarDuracion();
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

  protected cambiar(id: string, estado: string): void {
    void this.store.confirmar(id, estado as EstadoConfirmacion);
  }

  protected async copiar(url: string): Promise<void> {
    await navigator.clipboard.writeText(url);
    this.copiado.set(true);
    setTimeout(() => this.copiado.set(false), 2000);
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
      sincronizarCalendario: false,
    };
    await this.store.crear(cita);
  }
}
