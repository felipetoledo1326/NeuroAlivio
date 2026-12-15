import { IngresoResultado, NuevoPaciente, ObjetivoPlan, Pagina, Paciente, PacienteFicha } from '../models';

export abstract class PacienteRepository {
  abstract obtener(pagina: number, tamanoPagina: number): Promise<Pagina<Paciente>>;
  /** Lanza ErrorValidacion si el back rechaza los datos. */
  abstract registrarIngreso(nuevo: NuevoPaciente): Promise<IngresoResultado>;
  /** null si no existe o no es accesible. */
  abstract obtenerFicha(id: string): Promise<PacienteFicha | null>;
  abstract marcarObjetivo(objetivoId: string, logrado: boolean): Promise<ObjetivoPlan>;
}
