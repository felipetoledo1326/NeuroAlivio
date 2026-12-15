import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PacientesStore } from '@application/state';

@Component({
  selector: 'app-pacientes-lista-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <div class="pagina">
      <header class="cab">
        <div class="cab-txt">
          <span class="sub">{{ store.total() }} {{ store.total() === 1 ? 'paciente registrado' : 'pacientes registrados' }}</span>
          <h1>Pacientes</h1>
        </div>
        <a class="btn primario" routerLink="nuevo">Nuevo paciente</a>
      </header>

      @if (store.cargando()) {
        <p>Cargando…</p>
      }
      @if (store.error(); as e) {
        <p class="error" role="alert">{{ e }}</p>
      }

      <section class="card" aria-labelledby="lista-h">
        <div class="fila-t">
          <h2 id="lista-h" class="h2">Todos los pacientes</h2>
        </div>
        @if (store.vacio() && !store.error()) {
          <p class="sec">No hay pacientes registrados.</p>
        }
        <div class="scroll">
          <table>
            <thead>
              <tr>
                <th class="th">Paciente</th>
                <th class="th">Previsión</th>
                <th class="th">Teléfono</th>
                <th class="th">Estado</th>
              </tr>
            </thead>
            <tbody>
              @for (p of store.pacientes(); track p.id) {
                <tr>
                  <td class="td td-pac">
                    <a class="pac" [routerLink]="[p.id]">
                      <span class="avatar">{{ iniciales(p.nombreCompleto) }}</span>
                      <span class="pac-txt">
                        <span class="pac-n">{{ p.nombreCompleto }}</span>
                        <span class="pac-d">{{ p.rut?.toString() ?? 'RUT inválido' }}</span>
                      </span>
                    </a>
                  </td>
                  <td class="td" data-label="Previsión">{{ p.prevision || '—' }}</td>
                  <td class="td" data-label="Teléfono">{{ p.telefono || '—' }}</td>
                  <td class="td" data-label="Estado"><span class="chip">{{ estado(p.estado) }}</span></td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `,
  styles: `
    :host { display: block; box-sizing: border-box; padding: 32px clamp(16px, 3vw, 40px); }
    .pagina { max-width: 1160px; margin: 0 auto; display: flex; flex-direction: column; gap: 24px; }
    .cab { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 16px; }
    .cab-txt { display: flex; flex-direction: column; gap: 4px; }
    .sub { font-size: 13px; color: #56635f; }
    h1 { margin: 0; font-family: var(--na-fuente-titulo); font-size: 28px; font-weight: 700; }
    .btn { display: inline-flex; align-items: center; min-height: 44px; padding: 0 16px; border-radius: 10px; border: 1px solid #d3dad7;
      background: #fff; color: #17211f; font-size: 14px; font-weight: 600; text-decoration: none; }
    .btn.primario { background: #0f6b63; border-color: #0f6b63; color: #fff; }
    .error { background: var(--na-error-bg); color: var(--na-error-fg); padding: 8px 12px; border-radius: 10px; }
    .card { background: #fff; border: 1px solid #e1e6e4; border-radius: 16px; padding: 20px; display: flex; flex-direction: column; gap: 14px; }
    .h2 { margin: 0; font-family: var(--na-fuente-titulo); font-size: 17px; }
    .fila-t { display: flex; justify-content: space-between; align-items: center; }
    .sec { font-size: 13px; color: #56635f; margin: 0; }
    .scroll { overflow-x: auto; }
    table { width: 100%; min-width: 560px; border-collapse: collapse; font-size: 14px; }
    .th { padding: 10px 8px; font-weight: 600; border-bottom: 1px solid #e1e6e4; text-align: left; color: #56635f; font-size: 12px; text-transform: uppercase; letter-spacing: .04em; }
    .td { padding: 12px 8px; border-bottom: 1px solid #edf1ef; }
    .pac { display: flex; align-items: center; gap: 10px; text-decoration: none; color: #17211f; }
    .avatar { width: 34px; height: 34px; border-radius: 50%; background: #e3f1ef; color: #0a4f49; display: inline-flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 600; flex-shrink: 0; }
    .pac-txt { display: flex; flex-direction: column; }
    .pac-n { font-weight: 600; }
    .pac-d { font-size: 12px; color: #56635f; }
    .chip { display: inline-block; padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 700; background: #e3f1ef; color: #0a4f49; }

    @media (max-width: 768px) {
      :host { contain: inline-size; padding: 20px 16px; }
      .pagina { gap: 18px; }
    }
    @media (max-width: 640px) {
      h1 { font-size: 24px; }
      .cab .btn { width: 100%; justify-content: center; }
      .card { padding: 16px; }
      table { min-width: 0; }
      thead { display: none; }
      table, tbody, tr, td { display: block; }
      tr { border: 1px solid #edf1ef; border-radius: 12px; padding: 12px; margin-bottom: 10px; }
      .td { border-bottom: 0; padding: 6px 0; }
      .td[data-label] { display: flex; justify-content: space-between; align-items: center; gap: 12px; border-top: 1px solid #f3f6f4; }
      .td[data-label]::before { content: attr(data-label); font-size: 12px; font-weight: 600; color: #56635f; text-transform: uppercase; letter-spacing: .04em; }
      .td-pac { padding-bottom: 10px; }
    }
  `,
})
export class PacientesListaPageComponent implements OnInit {
  protected readonly store = inject(PacientesStore);

  ngOnInit(): void {
    void this.store.cargar();
  }

  protected estado(e: string): string {
    const t = e.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();
    return t.charAt(0).toUpperCase() + t.slice(1);
  }

  protected iniciales(nombre: string): string {
    const p = nombre.split(/\s+/).filter(Boolean);
    return ((p[0]?.[0] ?? '') + (p[1]?.[0] ?? '')).toUpperCase();
  }
}
