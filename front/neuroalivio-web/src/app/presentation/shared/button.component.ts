import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<button
    [type]="tipo()"
    [disabled]="deshabilitado()"
    [class.secundario]="variante() === 'secundario'"
  >
    <ng-content />
  </button>`,
  styles: `
    button {
      min-height: var(--na-control-alto);
      padding: 0 20px;
      border-radius: var(--na-radio);
      border: 1px solid var(--na-verde);
      background: var(--na-verde);
      color: #fff;
      font-weight: 600;
      cursor: pointer;
    }
    button:hover:not(:disabled) {
      background: var(--na-verde-oscuro);
    }
    button.secundario {
      background: var(--na-superficie);
      color: var(--na-verde);
    }
    button:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  `,
})
export class ButtonComponent {
  readonly tipo = input<'button' | 'submit'>('button');
  readonly variante = input<'primario' | 'secundario'>('primario');
  readonly deshabilitado = input(false);
}
