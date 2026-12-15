import { Injectable, inject } from '@angular/core';
import {
  CONSERVACION_MINIMA_ANIOS,
  Configuracion,
  ConfiguracionRepository,
  ErrorValidacion,
  UmbralAlerta,
} from '@domain/index';

@Injectable({ providedIn: 'root' })
export class GestionarConfiguracion {
  private readonly repo = inject(ConfiguracionRepository);

  obtener(): Promise<Configuracion> {
    return this.repo.obtener();
  }

  guardar(c: Configuracion): Promise<Configuracion> {
    if (c.conservacionFichasAnios < CONSERVACION_MINIMA_ANIOS)
      throw new ErrorValidacion({
        conservacionFichasAnios: ['Las fichas clínicas se conservan un mínimo de 15 años.'],
      });
    return this.repo.guardar(c);
  }

  actualizarUmbral(clave: string, valor: number): Promise<UmbralAlerta> {
    return this.repo.actualizarUmbral(clave, valor);
  }
}
