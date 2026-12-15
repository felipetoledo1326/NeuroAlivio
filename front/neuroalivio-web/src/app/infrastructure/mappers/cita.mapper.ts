import { Cita, EstadoConfirmacion, TipoCita } from '@domain/index';
import { CitaDto } from '../dtos/cita.dto';

export function citaDesdeDto(d: CitaDto): Cita {
  return {
    ...d,
    tipo: d.tipo as TipoCita,
    confirmacion: d.confirmacion as EstadoConfirmacion,
    inicio: new Date(d.inicio),
    fin: new Date(d.fin),
  };
}

export function citaADto(c: Cita): CitaDto {
  return { ...c, inicio: c.inicio.toISOString(), fin: c.fin.toISOString() };
}
