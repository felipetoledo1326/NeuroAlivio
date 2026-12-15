import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Configuracion, ConfiguracionRepository, ErrorValidacion, UmbralAlerta } from '@domain/index';
import { apiUrl } from './api-url';

@Injectable()
export class ConfiguracionHttpRepository extends ConfiguracionRepository {
  private readonly http = inject(HttpClient);

  obtener(): Promise<Configuracion> {
    return firstValueFrom(this.http.get<Configuracion>(apiUrl('/configuracion')));
  }

  async guardar(c: Configuracion): Promise<Configuracion> {
    try {
      return await firstValueFrom(this.http.put<Configuracion>(apiUrl('/configuracion'), c));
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

  actualizarUmbral(clave: string, valor: number): Promise<UmbralAlerta> {
    return firstValueFrom(
      this.http.put<UmbralAlerta>(apiUrl(`/configuracion/umbrales/${encodeURIComponent(clave)}`), { valor }),
    );
  }
}
