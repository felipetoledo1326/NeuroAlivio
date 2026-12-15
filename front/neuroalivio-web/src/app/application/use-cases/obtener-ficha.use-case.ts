import { Injectable, inject } from '@angular/core';
import { ObjetivoPlan, PacienteFicha, PacienteRepository } from '@domain/index';

@Injectable({ providedIn: 'root' })
export class ObtenerFicha {
  private readonly repo = inject(PacienteRepository);

  ejecutar(id: string): Promise<PacienteFicha | null> {
    return this.repo.obtenerFicha(id);
  }
}

@Injectable({ providedIn: 'root' })
export class MarcarObjetivo {
  private readonly repo = inject(PacienteRepository);

  ejecutar(objetivoId: string, logrado: boolean): Promise<ObjetivoPlan> {
    return this.repo.marcarObjetivo(objetivoId, logrado);
  }
}
