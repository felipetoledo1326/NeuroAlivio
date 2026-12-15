import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, firstValueFrom } from 'rxjs';
import { AutorizacionMedica, ErrorValidacion, IngresoResultado, NuevoPaciente, ObjetivoPlan, Paciente, PacienteFicha, PacienteRepository, Pagina } from '@domain/index';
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

  async registrarIngreso(nuevo: NuevoPaciente): Promise<IngresoResultado> {
    // El contrato del back (NuevoPacienteDto) coincide con el modelo de dominio.
    return this.enviar(() => this.http.post<IngresoResultado>(apiUrl('/pacientes'), nuevo));
  }

  async autorizarMedicamente(pacienteId: string, autorizacion: AutorizacionMedica): Promise<IngresoResultado> {
    return this.enviar(() =>
      this.http.post<IngresoResultado>(apiUrl(`/pacientes/${pacienteId}/autorizacion-medica`), autorizacion),
    );
  }

  private async enviar(peticion: () => Observable<IngresoResultado>): Promise<IngresoResultado> {
    try {
      return await firstValueFrom(peticion());
    } catch (e) {
      if (e instanceof HttpErrorResponse && e.status === 400) {
        const errores = (e.error?.errors ?? {}) as Record<string, string[]>;
        throw new ErrorValidacion(
          Object.keys(errores).length ? errores : { general: [e.error?.title ?? 'Datos inválidos.'] },
        );
      }
      throw e;
    }
  }

  async obtenerFicha(id: string): Promise<PacienteFicha | null> {
    try {
      return await firstValueFrom(this.http.get<PacienteFicha>(apiUrl(`/pacientes/${id}`)));
    } catch (e) {
      if (e instanceof HttpErrorResponse && e.status === 404) return null;
      throw e;
    }
  }

  marcarObjetivo(objetivoId: string, logrado: boolean): Promise<ObjetivoPlan> {
    return firstValueFrom(
      this.http.put<ObjetivoPlan>(apiUrl(`/pacientes/objetivos/${objetivoId}`), { logrado }),
    );
  }
}
