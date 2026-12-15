import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (titulo()) {
      <h2>{{ titulo() }}</h2>
    }
    <ng-content />
  `,
  styles: `
    :host {
      display: block;
      background: var(--na-superficie);
      border: 1px solid var(--na-borde);
      border-radius: var(--na-radio-lg);
      padding: 20px;
    }
    h2 {
      font-size: 1.1rem;
    }
  `,
})
export class CardComponent {
  readonly titulo = input('');
}
