import { Injectable, inject } from '@angular/core';
import { AgendaRepository, CalendarioPort, CitaAgenda, EstadoConfirmacion, PacienteAgenda } from '@domain/index';

@Injectable({ providedIn: 'root' })
export class ObtenerAgendaSemana {
  private readonly repo = inject(AgendaRepository);

  ejecutar(desde: Date): Promise<CitaAgenda[]> {
    return this.repo.obtenerSemana(desde);
  }
}

@Injectable({ providedIn: 'root' })
export class CambiarConfirmacion {
  private readonly repo = inject(AgendaRepository);

  ejecutar(id: string, estado: EstadoConfirmacion): Promise<void> {
    return this.repo.cambiarConfirmacion(id, estado);
  }
}

@Injectable({ providedIn: 'root' })
export class GestionarCalendarioTelefono {
  private readonly calendario = inject(CalendarioPort);

  obtenerUrl(): Promise<string> {
    return this.calendario.urlSuscripcion();
  }

  rotarUrl(): Promise<string> {
    return this.calendario.rotarUrl();
  }
}

@Injectable({ providedIn: 'root' })
export class BuscarPacientesAgenda {
  private readonly repo = inject(AgendaRepository);

  ejecutar(busqueda: string | null = null): Promise<PacienteAgenda[]> {
    return this.repo.buscarPacientes(busqueda);
  }
}
