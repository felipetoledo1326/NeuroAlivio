import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthStore } from '@application/state';
import { ButtonComponent } from '../../shared/button.component';

@Component({
  selector: 'app-login-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ButtonComponent],
  template: `
    <section class="login">
      <h1>NeuroAlivio</h1>
      <form (submit)="enviar($event, email.value, clave.value)">
        <label class="na-campo"
          >Correo <input #email type="email" autocomplete="username" required
        /></label>
        <label class="na-campo"
          >Contraseña <input #clave type="password" autocomplete="current-password" required
        /></label>
        @if (error()) {
          <p class="error" role="alert">{{ error() }}</p>
        }
        <app-button tipo="submit" [deshabilitado]="enviando()">Ingresar</app-button>
      </form>
    </section>
  `,
  styles: `
    .login {
      max-width: 380px;
      margin: 12vh auto;
      padding: 24px;
      background: var(--na-superficie);
      border: 1px solid var(--na-borde);
      border-radius: var(--na-radio-lg);
    }
    h1 {
      color: var(--na-verde);
    }
    .error {
      background: var(--na-error-bg);
      color: var(--na-error-fg);
      padding: 8px 12px;
      border-radius: var(--na-radio);
    }
  `,
})
export class LoginPageComponent {
  private readonly auth = inject(AuthStore);
  private readonly router = inject(Router);
  protected readonly enviando = signal(false);
  protected readonly error = this.auth.error;

  protected async enviar(e: Event, email: string, clave: string): Promise<void> {
    e.preventDefault();
    this.enviando.set(true);
    const ok = await this.auth.login(email, clave);
    this.enviando.set(false);
    if (ok) await this.router.navigateByUrl('/');
  }
}
