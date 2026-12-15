import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ProgramaVivifrail } from '@domain/enums';

@Component({
  selector: 'app-programa-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span [style.background]="bg()" [style.color]="fg()">{{ texto() }}</span>`,
  styles: `
    span {
      display: inline-flex;
      align-items: center;
      min-height: 28px;
      padding: 0 12px;
      border-radius: 8px;
      font-weight: 700;
    }
  `,
})
export class ProgramaBadgeComponent {
  readonly programa = input.required<ProgramaVivifrail>();
  readonly componenteE = input(false);

  private readonly letra = computed(() => this.programa().charAt(0).toLowerCase());
  protected readonly texto = computed(
    () => `${this.programa()}${this.componenteE() ? ' + E' : ''}`,
  );
  protected readonly bg = computed(
    () => `var(--na-prog-${this.componenteE() ? 'e' : this.letra()}-bg)`,
  );
  protected readonly fg = computed(
    () => `var(--na-prog-${this.componenteE() ? 'e' : this.letra()}-fg)`,
  );
}
