import { Cita } from '../models';

export abstract class AgendaRepository {
  abstract obtenerDelDia(fecha: Date): Promise<Cita[]>;
  abstract crear(cita: Cita): Promise<Cita>;
}
