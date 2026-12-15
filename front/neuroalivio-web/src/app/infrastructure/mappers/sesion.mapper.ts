import { Sesion } from '@domain/index';
import { SesionDto } from '../dtos/sesion.dto';

export function sesionADto(s: Sesion): SesionDto {
  return { ...s, fecha: s.fecha.toISOString() };
}
