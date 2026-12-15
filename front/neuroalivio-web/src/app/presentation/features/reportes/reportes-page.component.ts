import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-reportes-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<section class="na-pagina">
    <h1>Reportes</h1>
    <p>Página placeholder.</p>
  </section>`,
})
export class ReportesPageComponent {}
