import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-chip',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span [class]="tono()"><ng-content /></span>`,
  styles: `
    span {
      display: inline-flex;
      align-items: center;
      min-height: 28px;
      padding: 0 12px;
      border-radius: 999px;
      font-size: 0.85rem;
      font-weight: 500;
    }
    .neutro {
      background: var(--na-verde-claro);
      color: var(--na-verde-oscuro);
    }
    .alerta {
      background: var(--na-alerta-bg);
      color: var(--na-alerta-fg);
    }
    .error {
      background: var(--na-error-bg);
      color: var(--na-error-fg);
    }
  `,
})
export class ChipComponent {
  readonly tono = input<'neutro' | 'alerta' | 'error'>('neutro');
}
