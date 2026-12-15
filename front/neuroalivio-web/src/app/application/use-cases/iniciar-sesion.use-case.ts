import { Injectable, inject } from '@angular/core';
import { AuthPort, Usuario } from '@domain/index';

@Injectable({ providedIn: 'root' })
export class IniciarSesion {
  private readonly auth = inject(AuthPort);

  ejecutar(email: string, password: string): Promise<Usuario> {
    return this.auth.login(email, password);
  }
}
