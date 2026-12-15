import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-sesiones-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<section class="na-pagina">
    <h1>Registrar sesión</h1>
    <p>Página placeholder.</p>
  </section>`,
})
export class SesionesPageComponent {}
