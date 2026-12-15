import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-panel-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<section class="na-pagina">
    <h1>Panel</h1>
    <p>Página placeholder.</p>
  </section>`,
})
export class PanelPageComponent {}
