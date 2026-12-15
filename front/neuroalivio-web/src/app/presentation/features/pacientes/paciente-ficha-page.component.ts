import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-paciente-ficha-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <section class="na-pagina">
      <h1>Ficha del paciente</h1>
      <p>Paciente {{ id() }} (placeholder).</p>
      <a routerLink="/sesiones" [queryParams]="{ pacienteId: id() }">Registrar sesión</a>
    </section>
  `,
})
export class PacienteFichaPageComponent {
  readonly id = input.required<string>();
}
