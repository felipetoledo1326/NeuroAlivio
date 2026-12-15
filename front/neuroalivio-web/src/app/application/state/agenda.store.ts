import { Injectable, computed, inject, signal } from '@angular/core';
import { Cita, CitaAgenda, ErrorValidacion, EstadoConfirmacion, PacienteAgenda } from '@domain/index';
import { AgendarCita } from '../use-cases/agendar-cita.use-case';
import { ObtenerAgendaDelDia } from '../use-cases/obtener-agenda-del-dia.use-case';
import {
  BuscarPacientesAgenda,
  CambiarConfirmacion,
  GestionarCalendarioTelefono,
  ObtenerAgendaSemana,
} from '../use-cases/obtener-agenda-semana.use-case';

const lunesDe = (d: Date): Date => {
  const r = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  r.setDate(r.getDate() - ((r.getDay() + 6) % 7));
  return r;
};

@Injectable({ providedIn: 'root' })
export class AgendaStore {
  private readonly obtenerAgenda = inject(ObtenerAgendaDelDia);
  private readonly obtenerSemana = inject(ObtenerAgendaSemana);
  private readonly agendarCita = inject(AgendarCita);
  private readonly cambiarConfirmacion = inject(CambiarConfirmacion);
  private readonly calendario = inject(GestionarCalendarioTelefono);
  private readonly buscarPacientes = inject(BuscarPacientesAgenda);

  private readonly _citas = signal<Cita[]>([]);
  private readonly _semana = signal<CitaAgenda[]>([]);
  private readonly _desde = signal<Date>(lunesDe(new Date()));
  private readonly _cargando = signal(false);
  private readonly _error = signal<string | null>(null);
  private readonly _erroresCita = signal<string[]>([]);
  private readonly _pacientes = signal<PacienteAgenda[]>([]);
  private readonly _urlIcal = signal<string | null>(null);

  readonly citas = this._citas.asReadonly();
  readonly semana = this._semana.asReadonly();
  readonly desde = this._desde.asReadonly();
  readonly cargando = this._cargando.asReadonly();
  readonly error = this._error.asReadonly();
  readonly erroresCita = this._erroresCita.asReadonly();
  readonly pacientes = this._pacientes.asReadonly();
  readonly urlIcal = this._urlIcal.asReadonly();

  /** Los siete días de la semana mostrada, con sus citas ordenadas por hora. */
  readonly dias = computed(() => {
    const desde = this._desde();
    return Array.from({ length: 7 }, (_, i) => {
      const fecha = new Date(desde.getFullYear(), desde.getMonth(), desde.getDate() + i);
      const citas = this._semana()
        .filter((c) => c.inicio.toDateString() === fecha.toDateString())
        .sort((a, b) => a.inicio.getTime() - b.inicio.getTime());
      return { fecha, citas };
    });
  });

  async cargarDia(fecha: Date): Promise<void> {
    this._cargando.set(true);
    try {
      this._citas.set(await this.obtenerAgenda.ejecutar(fecha));
    } finally {
      this._cargando.set(false);
    }
  }

  async cargarSemana(desde: Date = this._desde()): Promise<void> {
    this._desde.set(lunesDe(desde));
    this._cargando.set(true);
    this._error.set(null);
    try {
      this._semana.set(await this.obtenerSemana.ejecutar(this._desde()));
    } catch {
      this._error.set('No se pudo cargar la agenda.');
    } finally {
      this._cargando.set(false);
    }
  }

  moverSemanas(n: number): Promise<void> {
    const d = this._desde();
    return this.cargarSemana(new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7 * n));
  }

  async crear(cita: Cita): Promise<boolean> {
    this._erroresCita.set([]);
    try {
      await this.agendarCita.ejecutar(cita);
      await this.cargarSemana();
      return true;
    } catch (e) {
      this._erroresCita.set(
        e instanceof ErrorValidacion ? e.mensajes() : ['No se pudo crear la cita.'],
      );
      return false;
    }
  }

  async confirmar(id: string, estado: EstadoConfirmacion): Promise<void> {
    try {
      await this.cambiarConfirmacion.ejecutar(id, estado);
      this._semana.update((l) => l.map((c) => (c.id === id ? { ...c, confirmacion: estado } : c)));
    } catch {
      this._error.set('No se pudo cambiar la confirmación.');
    }
  }

  async cargarPacientes(busqueda: string | null = null): Promise<void> {
    try {
      this._pacientes.set(await this.buscarPacientes.ejecutar(busqueda));
    } catch {
      this._error.set('No se pudo cargar la lista de pacientes.');
    }
  }

  async cargarUrlIcal(): Promise<void> {
    try {
      this._urlIcal.set(await this.calendario.obtenerUrl());
    } catch {
      this._error.set('No se pudo obtener la URL del calendario.');
    }
  }

  async rotarUrlIcal(): Promise<void> {
    try {
      this._urlIcal.set(await this.calendario.rotarUrl());
    } catch {
      this._error.set('No se pudo generar una URL nueva.');
    }
  }
}
