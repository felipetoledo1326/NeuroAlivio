import { Injectable, inject } from '@angular/core';
import { Paciente, PacienteRepository, Pagina } from '@domain/index';

@Injectable({ providedIn: 'root' })
export class ObtenerPacientes {
  private readonly repo = inject(PacienteRepository);

  ejecutar(pagina = 1, tamanoPagina = 20): Promise<Pagina<Paciente>> {
    return this.repo.obtener(pagina, tamanoPagina);
  }
}
