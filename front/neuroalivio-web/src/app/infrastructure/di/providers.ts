import { Provider } from '@angular/core';
import {
  AgendaRepository,
  AuthPort,
  CalendarioPort,
  PacienteRepository,
  PanelRepository,
  ConfiguracionRepository,
  ReporteRepository,
  SesionRepository,
} from '@domain/index';
import { AuthHttpAdapter } from '../auth/auth-http.adapter';
import { AgendaHttpRepository } from '../http/agenda-http.repository';
import { CalendarioHttpAdapter } from '../http/calendario-http.adapter';
import { ReporteHttpRepository } from '../http/reporte-http.repository';
import { ConfiguracionHttpRepository } from '../http/configuracion-http.repository';
import { PanelHttpRepository } from '../http/panel-http.repository';
import { PacienteHttpRepository } from '../http/paciente-http.repository';
import { SesionHttpRepository } from '../http/sesion-http.repository';

export const INFRASTRUCTURE_PROVIDERS: Provider[] = [
  { provide: PacienteRepository, useClass: PacienteHttpRepository },
  { provide: SesionRepository, useClass: SesionHttpRepository },
  { provide: AgendaRepository, useClass: AgendaHttpRepository },
  { provide: PanelRepository, useClass: PanelHttpRepository },
  { provide: ReporteRepository, useClass: ReporteHttpRepository },
  { provide: ConfiguracionRepository, useClass: ConfiguracionHttpRepository },
  { provide: AuthPort, useClass: AuthHttpAdapter },
  { provide: CalendarioPort, useClass: CalendarioHttpAdapter },
];
