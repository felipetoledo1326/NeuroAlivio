import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Paciente, PacienteRepository, Pagina } from '@domain/index';
import { PacienteDto, PaginaDto } from '../dtos/paciente.dto';
import { paginaPacientesDesdeDto } from '../mappers/paciente.mapper';
import { apiUrl } from './api-url';

@Injectable()
export class PacienteHttpRepository extends PacienteRepository {
  private readonly http = inject(HttpClient);

  async obtener(pagina: number, tamanoPagina: number): Promise<Pagina<Paciente>> {
    const params = new HttpParams().set('pagina', pagina).set('tamanoPagina', tamanoPagina);
    const dto = await firstValueFrom(
      this.http.get<PaginaDto<PacienteDto>>(apiUrl('/pacientes'), { params }),
    );
    return paginaPacientesDesdeDto(dto);
  }
}
