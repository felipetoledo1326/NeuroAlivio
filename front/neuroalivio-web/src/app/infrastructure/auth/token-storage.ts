import { Injectable } from '@angular/core';
import { Usuario } from '@domain/index';

const CLAVE = 'neuroalivio.auth';

interface Guardado {
  token: string;
  expiraEn: string;
  usuario: Usuario;
}

@Injectable({ providedIn: 'root' })
export class TokenStorage {
  guardar(token: string, expiraEn: string, usuario: Usuario): void {
    const g: Guardado = { token, expiraEn, usuario };
    localStorage.setItem(CLAVE, JSON.stringify(g));
  }

  private leer(): Guardado | null {
    const raw = localStorage.getItem(CLAVE);
    if (!raw) return null;
    try {
      const g = JSON.parse(raw) as Guardado;
      if (new Date(g.expiraEn).getTime() <= Date.now()) {
        this.limpiar();
        return null;
      }
      return g;
    } catch {
      this.limpiar();
      return null;
    }
  }

  token(): string | null {
    return this.leer()?.token ?? null;
  }

  usuario(): Usuario | null {
    return this.leer()?.usuario ?? null;
  }

  limpiar(): void {
    localStorage.removeItem(CLAVE);
  }
}
