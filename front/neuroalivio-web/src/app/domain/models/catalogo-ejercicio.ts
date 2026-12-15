import { BloqueEjercicio, ProgramaVivifrail } from '../enums';

export interface CatalogoEjercicio {
  id: string;
  nombre: string;
  bloque: BloqueEjercicio;
  paginaReferenciaVivifrail: number;
  programas: ProgramaVivifrail[];
  descripcion: string;
}
