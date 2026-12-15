import { Injectable } from '@angular/core';
import { SesionDto } from '../dtos/sesion.dto';

const CLAVE = 'neuroalivio.cola-sesiones';

/** Cola persistente (localStorage) de sesiones registradas sin conexión. */
@Injectable({ providedIn: 'root' })
export class ColaSesiones {
  listar(): SesionDto[] {
    try {
      return JSON.parse(localStorage.getItem(CLAVE) ?? '[]') as SesionDto[];
    } catch {
      return [];
    }
  }

  encolar(s: SesionDto): void {
    const cola = this.listar().filter((x) => x.id !== s.id);
    cola.push(s);
    localStorage.setItem(CLAVE, JSON.stringify(cola));
  }

  reemplazar(cola: SesionDto[]): void {
    localStorage.setItem(CLAVE, JSON.stringify(cola));
  }
}
