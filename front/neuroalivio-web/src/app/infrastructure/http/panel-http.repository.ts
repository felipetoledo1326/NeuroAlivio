import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Panel, PanelRepository } from '@domain/index';
import { apiUrl } from './api-url';

@Injectable()
export class PanelHttpRepository extends PanelRepository {
  private readonly http = inject(HttpClient);

  obtener(): Promise<Panel> {
    // El contrato del back (PanelDto) coincide con el modelo de dominio.
    return firstValueFrom(this.http.get<Panel>(apiUrl('/panel')));
  }
}
