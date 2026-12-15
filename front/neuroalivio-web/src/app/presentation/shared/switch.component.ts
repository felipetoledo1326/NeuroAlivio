import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'app-switch',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<button
    type="button"
    role="switch"
    [attr.aria-checked]="activo()"
    [attr.aria-label]="etiqueta()"
    [class.on]="activo()"
    (click)="cambio.emit(!activo())"
  >
    <span class="perilla"></span>
  </button>`,
  styles: `
    button {
      position: relative;
      width: 56px;
      height: var(--na-control-alto);
      border: 0;
      border-radius: 999px;
      background: var(--na-borde-fuerte);
      cursor: pointer;
      padding: 0;
    }
    button.on {
      background: var(--na-verde);
    }
    .perilla {
      position: absolute;
      top: 50%;
      left: 4px;
      width: 28px;
      height: 28px;
      margin-top: -14px;
      border-radius: 50%;
      background: #fff;
      transition: transform 0.15s;
    }
    button.on .perilla {
      transform: translateX(24px);
    }
  `,
})
export class SwitchComponent {
  readonly activo = input(false);
  readonly etiqueta = input('');
  readonly cambio = output<boolean>();
}
