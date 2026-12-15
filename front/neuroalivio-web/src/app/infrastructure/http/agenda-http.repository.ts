import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { AgendaRepository, Cita } from '@domain/index';
import { CitaDto } from '../dtos/cita.dto';
import { citaADto, citaDesdeDto } from '../mappers/cita.mapper';
import { apiUrl } from './api-url';

@Injectable()
export class AgendaHttpRepository extends AgendaRepository {
  private readonly http = inject(HttpClient);

  async obtenerDelDia(fecha: Date): Promise<Cita[]> {
    const params = new HttpParams().set('fecha', fecha.toISOString().slice(0, 10));
    const dtos = await firstValueFrom(this.http.get<CitaDto[]>(apiUrl('/agenda'), { params }));
    return dtos.map(citaDesdeDto);
  }

  async crear(cita: Cita): Promise<Cita> {
    return citaDesdeDto(
      await firstValueFrom(this.http.post<CitaDto>(apiUrl('/agenda'), citaADto(cita))),
    );
  }
}
