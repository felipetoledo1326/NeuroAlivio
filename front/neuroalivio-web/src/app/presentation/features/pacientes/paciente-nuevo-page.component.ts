import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-paciente-nuevo-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<section class="na-pagina">
    <h1>Nuevo paciente</h1>
    <p>Página placeholder.</p>
  </section>`,
})
export class PacienteNuevoPageComponent {}
