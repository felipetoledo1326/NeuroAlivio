import { ChangeDetectionStrategy, Component, effect, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthStore } from '@application/state';
import QRCode from 'qrcode';
import { ButtonComponent } from '../../shared/button.component';

@Component({
  selector: 'app-login-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ButtonComponent],
  template: `
    <section class="login">
      <img class="logo" src="logo.svg" alt="" width="64" height="64" />
      <h1>NeuroAlivio</h1>

      @if (motivo(); as m) { <p class="aviso" role="status">{{ m }}</p> }

      @switch (auth.paso()) {
        @case ('credenciales') {
          <form (submit)="enviar($event, email.value, clave.value)">
            <label class="na-campo"
              >Correo <input #email type="email" autocomplete="username" required
            /></label>
            <label class="na-campo"
              >Contraseña <input #clave type="password" autocomplete="current-password" required
            /></label>
            @if (auth.error()) { <p class="error" role="alert">{{ auth.error() }}</p> }
            <app-button tipo="submit" [deshabilitado]="enviando()">Ingresar</app-button>
          </form>
        }
        @case ('codigo') {
          <form (submit)="verificar($event, codigo.value)">
            <p>Ingresa el código de 6 dígitos de tu app autenticadora, o un código de recuperación.</p>
            <label class="na-campo"
              >Código <input #codigo inputmode="numeric" autocomplete="one-time-code" required
            /></label>
            @if (auth.error()) { <p class="error" role="alert">{{ auth.error() }}</p> }
            <app-button tipo="submit" [deshabilitado]="enviando()">Verificar</app-button>
            <app-button variante="secundario" (click)="auth.reiniciarLogin()">Volver</app-button>
          </form>
        }
        @case ('configurar2fa') {
          <form (submit)="activar($event, codigo.value)">
            <p>
              La consulta exige verificación en dos pasos. Escanea el código QR con una app autenticadora
              (Google Authenticator, Microsoft Authenticator, Authy…) e ingresa el primer código.
            </p>
            @if (qr(); as src) { <img class="qr" [src]="src" alt="Código QR para la app autenticadora" /> }
            <p class="sec">¿No puedes escanear? Clave manual: <code>{{ auth.config2fa()?.clave }}</code></p>
            <label class="na-campo"
              >Código de 6 dígitos <input #codigo inputmode="numeric" autocomplete="one-time-code" required
            /></label>
            @if (auth.error()) { <p class="error" role="alert">{{ auth.error() }}</p> }
            <app-button tipo="submit" [deshabilitado]="enviando()">Activar</app-button>
            <app-button variante="secundario" (click)="auth.reiniciarLogin()">Cancelar</app-button>
          </form>
        }
        @case ('recuperacion') {
          <p>
            Verificación activada. Guarda estos códigos de recuperación en un lugar seguro: cada uno sirve
            una sola vez si pierdes tu teléfono y <strong>no se volverán a mostrar</strong>.
          </p>
          <ul class="codigos">
            @for (c of auth.codigosRecuperacion(); track c) { <li>{{ c }}</li> }
          </ul>
          <app-button (click)="continuar()">Ya los guardé</app-button>
        }
      }
    </section>
  `,
  styles: `
    .login { max-width: 400px; margin: 10vh auto; padding: 24px; background: var(--na-superficie);
      border: 1px solid var(--na-borde); border-radius: var(--na-radio-lg); }
    .logo { display: block; margin: 0 auto 8px; border-radius: 16px; }
    h1 { color: var(--na-verde); }
    .error { background: var(--na-error-bg); color: var(--na-error-fg); padding: 8px 12px; border-radius: var(--na-radio); }
    .aviso { background: var(--na-alerta-bg); color: var(--na-alerta-fg); padding: 8px 12px; border-radius: var(--na-radio); }
    .sec { color: var(--na-texto-sec); font-size: 0.9rem; }
    .qr { display: block; margin: 0 auto 8px; width: 200px; height: 200px; }
    .codigos { columns: 2; font-family: monospace; padding-left: 20px; }
    form { display: grid; gap: 8px; }
    @media (max-width: 480px) {
      .login { margin: 5vh 12px; padding: 20px 16px; }
      .qr { max-width: 100%; height: auto; aspect-ratio: 1; }
      .codigos { columns: 1; }
    }
  `,
})
export class LoginPageComponent {
  protected readonly auth = inject(AuthStore);
  private readonly router = inject(Router);
  private readonly ruta = inject(ActivatedRoute).snapshot.queryParamMap;
  protected readonly motivo = signal(
    this.ruta.has('inactividad')
      ? 'Tu sesión se cerró por inactividad. Vuelve a ingresar.'
      : this.ruta.has('expirada')
        ? 'Tu sesión expiró. Vuelve a ingresar.'
        : null,
  );
  protected readonly enviando = signal(false);
  protected readonly qr = signal<string | null>(null);

  constructor() {
    this.auth.logout(); // entrar a /login cierra cualquier sesión previa
    effect(() => {
      const uri = this.auth.config2fa()?.uriOtpauth;
      if (!uri) this.qr.set(null);
      else void QRCode.toDataURL(uri, { margin: 1, width: 200 }).then((d) => this.qr.set(d));
    });
  }

  protected async enviar(e: Event, email: string, clave: string): Promise<void> {
    e.preventDefault();
    await this.ejecutar(() => this.auth.login(email, clave));
  }

  protected async verificar(e: Event, codigo: string): Promise<void> {
    e.preventDefault();
    await this.ejecutar(() => this.auth.enviarCodigo(codigo));
  }

  protected async activar(e: Event, codigo: string): Promise<void> {
    e.preventDefault();
    this.enviando.set(true);
    await this.auth.activar2Fa(codigo);
    this.enviando.set(false);
  }

  protected async continuar(): Promise<void> {
    this.auth.finalizarRecuperacion();
    await this.router.navigateByUrl('/');
  }

  private async ejecutar(accion: () => Promise<boolean>): Promise<void> {
    this.enviando.set(true);
    const ok = await accion();
    this.enviando.set(false);
    if (ok) await this.router.navigateByUrl('/');
  }
}
