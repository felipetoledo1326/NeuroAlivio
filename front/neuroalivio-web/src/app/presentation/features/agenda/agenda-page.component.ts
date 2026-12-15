import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-agenda-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<section class="na-pagina">
    <h1>Agenda</h1>
    <p>Página placeholder.</p>
  </section>`,
})
export class AgendaPageComponent {}
