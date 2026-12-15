import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-configuracion-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<section class="na-pagina">
    <h1>Configuración</h1>
    <p>Página placeholder.</p>
  </section>`,
})
export class ConfiguracionPageComponent {}
