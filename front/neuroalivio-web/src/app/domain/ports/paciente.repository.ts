import { Pagina, Paciente } from '../models';

export abstract class PacienteRepository {
  abstract obtener(pagina: number, tamanoPagina: number): Promise<Pagina<Paciente>>;
}
