import { Injectable, inject } from '@angular/core';
import { BanderaRoja, EstadoSesion, Sesion, SesionRepository } from '@domain/index';

@Injectable({ providedIn: 'root' })
export class RegistrarSesion {
  private readonly repo = inject(SesionRepository);

  /** Una sesión con banderas rojas no puede quedar como Completada. */
  ejecutar(sesion: Sesion, permitirCola = true): Promise<{ enCola: boolean }> {
    const banderas: BanderaRoja[] = sesion.banderasRojas;
    if (banderas.length > 0 && sesion.estado === EstadoSesion.Completada) {
      throw new Error('Una sesión con banderas rojas debe suspenderse o quedar en borrador.');
    }
    return this.repo.registrar(sesion, permitirCola);
  }
}
