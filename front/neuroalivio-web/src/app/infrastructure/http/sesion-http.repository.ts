import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Sesion, SesionPreparacion, SesionRepository } from '@domain/index';
import { sesionADto } from '../mappers/sesion.mapper';
import { ColaSesiones } from '../offline/cola-sesiones';
import { apiUrl } from './api-url';

@Injectable()
export class SesionHttpRepository extends SesionRepository {
  private readonly http = inject(HttpClient);
  private readonly cola = inject(ColaSesiones);

  async registrar(sesion: Sesion, permitirCola: boolean): Promise<{ enCola: boolean }> {
    const dto = sesionADto(sesion);
    try {
      await firstValueFrom(this.http.post(apiUrl('/sesiones'), dto));
      return { enCola: false };
    } catch (e) {
      // status 0 = sin red; cualquier otro error HTTP es un rechazo real del servidor.
      if (permitirCola && e instanceof HttpErrorResponse && e.status === 0) {
        this.cola.encolar(dto);
        return { enCola: true };
      }
      throw e;
    }
  }

  async preparar(pacienteId: string): Promise<SesionPreparacion | null> {
    try {
      return await firstValueFrom(
        this.http.get<SesionPreparacion>(apiUrl(`/pacientes/${pacienteId}/sesion/preparar`)),
      );
    } catch (e) {
      if (e instanceof HttpErrorResponse && e.status === 404) return null;
      throw e;
    }
  }
}
