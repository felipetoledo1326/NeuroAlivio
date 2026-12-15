import { AyudaTecnica, EstadoPaciente, Paciente, Pagina, Rut, Sexo } from '@domain/index';
import { PacienteDto, PaginaDto } from '../dtos/paciente.dto';

export function pacienteDesdeDto(d: PacienteDto): Paciente {
  return {
    id: d.id,
    nombreCompleto: d.nombreCompleto,
    rut: Rut.crear(d.rut),
    fechaNacimiento: new Date(d.fechaNacimiento),
    sexo: d.sexo as Sexo,
    telefono: d.telefono ?? '',
    prevision: d.prevision ?? '',
    ayudaTecnica: d.ayudaTecnica as AyudaTecnica,
    estado: d.estado as EstadoPaciente,
  };
}

export function paginaPacientesDesdeDto(d: PaginaDto<PacienteDto>): Pagina<Paciente> {
  return { ...d, items: d.items.map(pacienteDesdeDto) };
}
