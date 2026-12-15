import { AyudaTecnica, EstadoPaciente, Sexo } from '../enums';
import { Rut } from '../value-objects';

export interface Paciente {
  id: string;
  nombreCompleto: string;
  rut: Rut | null;
  fechaNacimiento: Date;
  sexo: Sexo;
  telefono: string;
  prevision: string;
  ayudaTecnica: AyudaTecnica;
  estado: EstadoPaciente;
}
