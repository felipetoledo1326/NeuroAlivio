import { Usuario } from '../models';

/** Resultado de un intento de login: con la verificación en dos pasos activa puede quedar incompleto. */
export type ResultadoLogin =
  | { estado: 'ok'; usuario: Usuario }
  | { estado: 'requiereCodigo' }
  | { estado: 'requiereConfiguracion2Fa' };

export interface Configuracion2Fa {
  clave: string;
  uriOtpauth: string;
}

export interface Activacion2Fa {
  usuario: Usuario;
  /** Se muestran una sola vez. */
  codigosRecuperacion: string[];
}

export abstract class AuthPort {
  /** Lanza si las credenciales (o el código) no son válidos. */
  abstract login(email: string, password: string, codigo?: string): Promise<ResultadoLogin>;
  abstract preparar2Fa(email: string, password: string): Promise<Configuracion2Fa>;
  abstract activar2Fa(email: string, password: string, codigo: string): Promise<Activacion2Fa>;
  abstract logout(): void;
  abstract usuarioActual(): Usuario | null;
}
