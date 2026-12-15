import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PacientesStore } from '@application/state';

@Component({
  selector: 'app-pacientes-lista-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <section class="na-pagina">
      <h1>Pacientes</h1>
      <a routerLink="nuevo">Nuevo paciente</a>
      @if (store.cargando()) {
        <p>Cargando…</p>
      }
      @if (store.error(); as e) {
        <p role="alert">{{ e }}</p>
      }
      @if (store.vacio() && !store.error()) {
        <p>No hay pacientes registrados.</p>
      }
      <ul>
        @for (p of store.pacientes(); track p.id) {
          <li>
            <a [routerLink]="[p.id]">{{ p.nombreCompleto }}</a>
            · {{ p.rut?.toString() ?? 'RUT inválido' }} · {{ p.estado }}
          </li>
        }
      </ul>
      <p>Total: {{ store.total() }}</p>
    </section>
  `,
})
export class PacientesListaPageComponent implements OnInit {
  protected readonly store = inject(PacientesStore);

  ngOnInit(): void {
    void this.store.cargar();
  }
}
