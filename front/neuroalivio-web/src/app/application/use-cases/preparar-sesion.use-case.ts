import { Injectable, inject } from '@angular/core';
import { SesionPreparacion, SesionRepository } from '@domain/index';

@Injectable({ providedIn: 'root' })
export class PrepararSesion {
  private readonly repo = inject(SesionRepository);

  ejecutar(pacienteId: string): Promise<SesionPreparacion | null> {
    return this.repo.preparar(pacienteId);
  }
}
