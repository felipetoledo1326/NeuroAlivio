import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import {
  AgendaRepository,
  Cita,
  CitaAgenda,
  ErrorValidacion,
  PacienteAgenda,
  EstadoConfirmacion,
  TipoCita,
} from '@domain/index';
import { CitaAgendaDto, CitaDto } from '../dtos/cita.dto';
import { citaADto, citaDesdeDto } from '../mappers/cita.mapper';
import { apiUrl } from './api-url';
import { fechaLocalISO } from './fecha-local';

@Injectable()
export class AgendaHttpRepository extends AgendaRepository {
  private readonly http = inject(HttpClient);

  async obtenerDelDia(fecha: Date): Promise<Cita[]> {
    const params = new HttpParams().set('fecha', fechaLocalISO(fecha));
    const dtos = await firstValueFrom(this.http.get<CitaDto[]>(apiUrl('/agenda'), { params }));
    return dtos.map(citaDesdeDto);
  }

  async obtenerSemana(desde: Date): Promise<CitaAgenda[]> {
    const params = new HttpParams().set('desde', fechaLocalISO(desde));
    const dtos = await firstValueFrom(
      this.http.get<CitaAgendaDto[]>(apiUrl('/agenda/semana'), { params }),
    );
    return dtos.map((d) => ({
      ...d,
      tipo: d.tipo as TipoCita,
      confirmacion: d.confirmacion as EstadoConfirmacion,
      inicio: new Date(d.inicio),
      fin: new Date(d.fin),
    }));
  }

  buscarPacientes(busqueda: string | null): Promise<PacienteAgenda[]> {
    let params = new HttpParams();
    if (busqueda) params = params.set('busqueda', busqueda);
    return firstValueFrom(this.http.get<PacienteAgenda[]>(apiUrl('/agenda/pacientes'), { params }));
  }

  async crear(cita: Cita): Promise<Cita> {
    try {
      return citaDesdeDto(
        await firstValueFrom(this.http.post<CitaDto>(apiUrl('/agenda'), citaADto(cita))),
      );
    } catch (e) {
      if (e instanceof HttpErrorResponse && e.status === 400) {
        const errores = (e.error?.errors ?? {}) as Record<string, string[]>;
        throw new ErrorValidacion(
          Object.keys(errores).length ? errores : { general: [e.error?.title ?? 'Cita inválida.'] },
        );
      }
      throw e;
    }
  }

  async cambiarConfirmacion(id: string, estado: EstadoConfirmacion): Promise<void> {
    await firstValueFrom(this.http.put(apiUrl(`/agenda/${id}/confirmacion`), { estado }));
  }
}
