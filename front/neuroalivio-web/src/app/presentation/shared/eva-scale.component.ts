import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'app-eva-scale',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="escala" role="radiogroup" aria-label="Escala EVA 0 a 10">
      @for (n of niveles; track n) {
        <button
          type="button"
          role="radio"
          [attr.aria-checked]="valor() === n"
          [class.sel]="valor() === n"
          (click)="cambio.emit(n)"
        >
          {{ n }}
        </button>
      }
    </div>
  `,
  styles: `
    .escala {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    button {
      min-width: var(--na-control-alto);
      min-height: var(--na-control-alto);
      border: 1px solid var(--na-borde-fuerte);
      border-radius: var(--na-radio);
      background: var(--na-superficie);
      cursor: pointer;
      font-weight: 600;
    }
    button.sel {
      background: var(--na-verde);
      color: #fff;
      border-color: var(--na-verde);
    }
  `,
})
export class EvaScaleComponent {
  protected readonly niveles = Array.from({ length: 11 }, (_, i) => i);
  readonly valor = input<number | null>(null);
  readonly cambio = output<number>();
}
