import { Injectable, inject, signal } from '@angular/core';
import { AuthPort, Usuario } from '@domain/index';
import { IniciarSesion } from '../use-cases/iniciar-sesion.use-case';

@Injectable({ providedIn: 'root' })
export class AuthStore {
  private readonly auth = inject(AuthPort);
  private readonly iniciarSesion = inject(IniciarSesion);

  private readonly _usuario = signal<Usuario | null>(this.auth.usuarioActual());
  private readonly _error = signal<string | null>(null);

  readonly usuario = this._usuario.asReadonly();
  readonly error = this._error.asReadonly();

  async login(email: string, password: string): Promise<boolean> {
    this._error.set(null);
    try {
      this._usuario.set(await this.iniciarSesion.ejecutar(email, password));
      return true;
    } catch {
      this._error.set('Credenciales inválidas.');
      return false;
    }
  }

  logout(): void {
    this.auth.logout();
    this._usuario.set(null);
  }
}
