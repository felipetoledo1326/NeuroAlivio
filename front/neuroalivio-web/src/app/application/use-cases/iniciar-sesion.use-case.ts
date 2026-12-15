import { Injectable, inject } from '@angular/core';
import { Activacion2Fa, AuthPort, Configuracion2Fa, ResultadoLogin } from '@domain/index';

@Injectable({ providedIn: 'root' })
export class IniciarSesion {
  private readonly auth = inject(AuthPort);

  ejecutar(email: string, password: string, codigo?: string): Promise<ResultadoLogin> {
    return this.auth.login(email, password, codigo);
  }

  preparar2Fa(email: string, password: string): Promise<Configuracion2Fa> {
    return this.auth.preparar2Fa(email, password);
  }

  activar2Fa(email: string, password: string, codigo: string): Promise<Activacion2Fa> {
    return this.auth.activar2Fa(email, password, codigo);
  }
}
