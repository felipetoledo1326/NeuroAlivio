import { Injectable, inject } from '@angular/core';
import { Panel, PanelRepository } from '@domain/index';

@Injectable({ providedIn: 'root' })
export class ObtenerPanel {
  private readonly repo = inject(PanelRepository);

  ejecutar(): Promise<Panel> {
    return this.repo.obtener();
  }
}
