import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { SesionStore } from '@application/state';
import {
  BanderaRoja,
  CalculoLogroSesion,
  Dosificacion,
  EstadoLogro,
  EstadoSesion,
  Sesion,
  SignosVitales,
} from '@domain/index';
import { ButtonComponent } from '../../shared/button.component';
import { CardComponent } from '../../shared/card.component';
import { ChipComponent } from '../../shared/chip.component';

const num = (v: string): number | null => (v.trim() === '' || isNaN(Number(v)) ? null : Number(v));
const ETIQUETA_BANDERA: Record<BanderaRoja, string> = {
  [BanderaRoja.DolorToracico]: 'Dolor torácico',
  [BanderaRoja.Disnea]: 'Disnea desproporcionada',
  [BanderaRoja.Palpitaciones]: 'Palpitaciones',
  [BanderaRoja.Mareo]: 'Mareo',
  [BanderaRoja.PalidezSudoracion]: 'Palidez o sudoración fría',
  [BanderaRoja.Nauseas]: 'Náuseas',
  [BanderaRoja.DolorPatelar]: 'Dolor patelar > 3/10',
  [BanderaRoja.PresionAlta]: 'PA sobre el umbral',
};

@Component({
  selector: 'app-sesiones-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, RouterLink, DecimalPipe, ButtonComponent, CardComponent, ChipComponent],
  template: `
    <section class="na-pagina">
      <h1>Registrar sesión</h1>
      @if (!paciente()) {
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
        <header class="cab">
          <strong>{{ p.pacienteNombre }}</strong>
          <span class="sec">{{ p.edad }} años · {{ p.programa }}{{ p.componenteE ? ' + E' : '' }} · Semana {{ p.semana }} · Sesión {{ p.numeroSesion }}</span>
        </header>
        @for (a of p.alertas; track $index) { <p class="aviso" role="status">⚠ {{ a }}</p> }

        <app-card titulo="Dosificación">
          <p class="sec">{{ p.motivoSugerencia }}</p>
          @if (p.semanaAnterior; as s) {
            <p class="sec">Semana {{ s.semana }}: logro {{ s.logro * 100 | number: '1.0-0' }}%, EVA {{ s.evaBasal ?? '—' }} → {{ s.evaPost ?? '—' }}</p>
          }
          <label class="check"><input type="radio" name="dosis" [checked]="dosificacion() === 'Mantener'" (change)="dosificacion.set('Mantener')" /> Mantener</label>
          <label class="check"><input type="radio" name="dosis" [checked]="dosificacion() === 'Avanzar'" (change)="dosificacion.set('Avanzar')" /> Avanzar</label>
        </app-card>

        <app-card titulo="Signos vitales y dolor (antes)">
          <div class="rejilla">
            <label class="na-campo">PA sistólica<input type="number" (input)="pas.set(num($any($event.target).value))" /></label>
            <label class="na-campo">PA diastólica<input type="number" (input)="pad.set(num($any($event.target).value))" /></label>
            <label class="na-campo">FC<input type="number" (input)="fc.set(num($any($event.target).value))" /></label>
            <label class="na-campo">SpO₂<input type="number" (input)="spo2.set(num($any($event.target).value))" /></label>
            <label class="na-campo">Borg (0-10)<input type="number" min="0" max="10" (input)="borg.set(num($any($event.target).value))" /></label>
            <label class="na-campo">EVA antes (0-10)<input type="number" min="0" max="10" (input)="evaPre.set(num($any($event.target).value))" /></label>
          </div>
          @if (paSobreUmbral()) {
            <p class="aviso" role="alert">PA sobre {{ p.umbrales.paSistolica }}/{{ p.umbrales.paDiastolica }}: la sesión se suspenderá.</p>
          }
        </app-card>

        <app-card titulo="Banderas rojas">
          <div class="rejilla">
            @for (b of banderas; track b.valor) {
              <label class="check">
                <input type="checkbox" [checked]="marcadas().has(b.valor)" (change)="alternarBandera(b.valor)" /> {{ b.texto }}
              </label>
            }
          </div>
          @if (suspendida()) {
            <app-chip tono="error">La sesión quedará Suspendida</app-chip>
          }
        </app-card>

        @for (bl of p.bloques; track bl.bloque) {
          <app-card [titulo]="bl.titulo">
            <p class="sec">{{ bl.nota }}</p>
            @for (e of bl.ejercicios; track e.id) {
              <div class="ejercicio">
                <div>
                  <strong>{{ e.nombre }}</strong>
                  <div class="sec">{{ dosisDe(e) ?? 'Sin dosis' }}{{ e.paginaReferencia ? ' · pág. ' + e.paginaReferencia : '' }}</div>
                </div>
                <select [attr.aria-label]="'Logro de ' + e.nombre" [value]="logroDe(e.id)" (change)="fijarLogro(e.id, $any($event.target).value)">
                  <option value="Completo">Completo</option>
                  <option value="Parcial">Parcial</option>
                  <option value="NoRealizado">No realizado</option>
                </select>
              </div>
            }
          </app-card>
        }

        <app-card titulo="Cierre">
          <p>Logro de la sesión: <strong>{{ logroTotal() * 100 | number: '1.0-0' }}%</strong></p>
          <div class="rejilla">
            <label class="na-campo">EVA después (0-10)<input type="number" min="0" max="10" (input)="evaPost.set(num($any($event.target).value))" /></label>
            <label class="na-campo">PA sistólica (post)<input type="number" (input)="pasPost.set(num($any($event.target).value))" /></label>
            <label class="na-campo">PA diastólica (post)<input type="number" (input)="padPost.set(num($any($event.target).value))" /></label>
            <label class="na-campo">FC (post)<input type="number" (input)="fcPost.set(num($any($event.target).value))" /></label>
          </div>
          <label class="na-campo">Observaciones<textarea rows="2" [(ngModel)]="observaciones"></textarea></label>
          <label class="na-campo">Indicaciones para el domicilio<textarea rows="2" [(ngModel)]="indicaciones"></textarea></label>
          @if (!suspendida()) {
            <label class="check"><input type="checkbox" [(ngModel)]="avanzaSemana" /> Avanzar el plan a la semana siguiente</label>
          }
          <app-button [deshabilitado]="store.guardando() || evaInvalida()" (click)="guardar()">
            {{ suspendida() ? 'Registrar suspensión' : 'Registrar sesión' }}
          </app-button>
        </app-card>
      }
    </section>
  `,
  styles: `
    .cab { display: flex; flex-direction: column; margin-bottom: 12px; }
    .sec { color: var(--na-texto-sec); font-size: 0.9rem; }
    .error { background: var(--na-error-bg); color: var(--na-error-fg); padding: 8px 12px; border-radius: var(--na-radio); }
    .aviso { background: var(--na-alerta-bg); color: var(--na-alerta-fg); padding: 8px 12px; border-radius: var(--na-radio); }
    app-card { margin-bottom: 16px; }
    .rejilla { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 4px 16px; }
    .check { display: flex; align-items: center; gap: 10px; min-height: var(--na-control-alto); }
    .check input { min-height: 0; width: 20px; height: 20px; }
    .ejercicio { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 8px 0; border-top: 1px solid var(--na-borde); }
    select, textarea { padding: 8px 12px; border: 1px solid var(--na-borde-fuerte); border-radius: var(--na-radio); background: var(--na-superficie); }
  `,
})
export class SesionesPageComponent implements OnInit {
  /** Query param ?paciente=<id> (withComponentInputBinding). */
  readonly paciente = input<string | undefined>();
  protected readonly store = inject(SesionStore);
  protected readonly num = num;

  protected readonly banderas = (Object.keys(ETIQUETA_BANDERA) as BanderaRoja[])
    .filter((b) => b !== BanderaRoja.PresionAlta)
    .map((b) => ({ valor: b, texto: ETIQUETA_BANDERA[b] }));

  protected readonly dosificacion = signal<'Mantener' | 'Avanzar'>('Mantener');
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

  protected dosisDe(e: { dosisMantener: string | null; dosisAvanzar: string | null }): string | null {
    return this.dosificacion() === 'Avanzar' ? e.dosisAvanzar : e.dosisMantener;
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
    if (this.paSobreUmbral()) banderas.push(BanderaRoja.PresionAlta);
    const post: SignosVitales | null =
      this.pasPost() === null && this.padPost() === null && this.fcPost() === null
        ? null
        : { paSistolica: this.pasPost(), paDiastolica: this.padPost(), fc: this.fcPost(), spo2: null, borg: null };
    const l = this.logros();
    const sesion: Sesion = {
      id: crypto.randomUUID(), // idempotencia: la cola offline reenvía el mismo Id
      pacienteId: p.pacienteId,
      planId: p.planId,
      semana: p.semana,
      numeroSesion: p.numeroSesion,
      fecha: new Date(),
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
