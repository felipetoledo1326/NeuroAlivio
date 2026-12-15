import { Cita, CitaAgenda, PacienteAgenda } from '../models';
import { EstadoConfirmacion } from '../enums';

export abstract class AgendaRepository {
  abstract obtenerDelDia(fecha: Date): Promise<Cita[]>;
  /** Siete días desde `desde` (hora local de Santiago). */
  abstract obtenerSemana(desde: Date): Promise<CitaAgenda[]>;
  abstract buscarPacientes(busqueda: string | null): Promise<PacienteAgenda[]>;
  /** Lanza ErrorValidacion si el back rechaza la cita (p. ej. se solapa). */
  abstract crear(cita: Cita): Promise<Cita>;
  abstract cambiarConfirmacion(id: string, estado: EstadoConfirmacion): Promise<void>;
}
