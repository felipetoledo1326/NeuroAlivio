import { EstadoLogro } from '../enums';

export interface RegistroEjercicio {
  ejercicioId: string;
  dosisIndicada: string | null;
  logrado: EstadoLogro;
}
