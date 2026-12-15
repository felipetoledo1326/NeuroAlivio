import { Usuario } from '../models';

export abstract class AuthPort {
  abstract login(email: string, password: string): Promise<Usuario>;
  abstract logout(): void;
  abstract usuarioActual(): Usuario | null;
}
