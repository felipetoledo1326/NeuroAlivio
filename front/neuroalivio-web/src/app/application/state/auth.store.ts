import { Injectable, inject, signal } from '@angular/core';
import { AuthPort, Configuracion2Fa, Usuario } from '@domain/index';
import { IniciarSesion } from '../use-cases/iniciar-sesion.use-case';

/** Paso del formulario de ingreso. */
export type PasoLogin = 'credenciales' | 'codigo' | 'configurar2fa' | 'recuperacion';

@Injectable({ providedIn: 'root' })
export class AuthStore {
  private readonly auth = inject(AuthPort);
  private readonly iniciarSesion = inject(IniciarSesion);

  private readonly _usuario = signal<Usuario | null>(this.auth.usuarioActual());
  private readonly _error = signal<string | null>(null);
  private readonly _paso = signal<PasoLogin>('credenciales');
  private readonly _config2fa = signal<Configuracion2Fa | null>(null);
  private readonly _codigosRecuperacion = signal<string[]>([]);
  // Credenciales retenidas en memoria solo durante el ingreso, para los pasos de código / activación.
  private credenciales: { email: string; password: string } | null = null;

  readonly usuario = this._usuario.asReadonly();
  readonly error = this._error.asReadonly();
  readonly paso = this._paso.asReadonly();
  readonly config2fa = this._config2fa.asReadonly();
  readonly codigosRecuperacion = this._codigosRecuperacion.asReadonly();

  /** true si el ingreso terminó (hay sesión y, si se generaron, ya se vieron los códigos de recuperación). */
  async login(email: string, password: string, codigo?: string): Promise<boolean> {
    this._error.set(null);
    try {
      const r = await this.iniciarSesion.ejecutar(email, password, codigo);
      this.credenciales = { email, password };
      if (r.estado === 'ok') return this.terminar(r.usuario);
      if (r.estado === 'requiereCodigo') {
        this._paso.set('codigo');
        return false;
      }
      this._config2fa.set(await this.iniciarSesion.preparar2Fa(email, password));
      this._paso.set('configurar2fa');
      return false;
    } catch {
      this._error.set(codigo ? 'Código inválido o cuenta bloqueada.' : 'Credenciales inválidas.');
      return false;
    }
  }

  /** Segundo paso: código de la app autenticadora (o de recuperación). */
  async enviarCodigo(codigo: string): Promise<boolean> {
    if (!this.credenciales) return false;
    return this.login(this.credenciales.email, this.credenciales.password, codigo);
  }

  /** Confirma la app autenticadora con su primer código. Pasa al paso de códigos de recuperación. */
  async activar2Fa(codigo: string): Promise<void> {
    if (!this.credenciales) return;
    this._error.set(null);
    try {
      const r = await this.iniciarSesion.activar2Fa(this.credenciales.email, this.credenciales.password, codigo);
      this._usuario.set(r.usuario);
      this._codigosRecuperacion.set(r.codigosRecuperacion);
      this._paso.set('recuperacion');
    } catch {
      this._error.set('Código inválido. Revisa la hora de tu teléfono e inténtalo de nuevo.');
    }
  }

  /** El usuario ya guardó sus códigos de recuperación. */
  finalizarRecuperacion(): void {
    this._codigosRecuperacion.set([]);
    this.reiniciarLogin();
  }

  reiniciarLogin(): void {
    this.credenciales = null;
    this._paso.set('credenciales');
    this._config2fa.set(null);
    this._error.set(null);
  }

  logout(): void {
    this.auth.logout();
    this._usuario.set(null);
    this.reiniciarLogin();
  }

  private terminar(usuario: Usuario): boolean {
    this._usuario.set(usuario);
    this.reiniciarLogin();
    return true;
  }
}
