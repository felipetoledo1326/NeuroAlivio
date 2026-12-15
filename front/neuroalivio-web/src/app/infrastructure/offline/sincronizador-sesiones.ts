import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { apiUrl } from '../http/api-url';
import { ColaSesiones } from './cola-sesiones';

/** Envía la cola pendiente cuando vuelve la red. */
@Injectable({ providedIn: 'root' })
export class SincronizadorSesiones {
  private readonly http = inject(HttpClient);
  private readonly cola = inject(ColaSesiones);
  private enCurso = false;

  iniciar(): void {
    window.addEventListener('online', () => void this.sincronizar());
    if (navigator.onLine) void this.sincronizar();
  }

  async sincronizar(): Promise<void> {
    if (this.enCurso) return;
    this.enCurso = true;
    try {
      const pendientes = this.cola.listar();
      const fallidas = [];
      for (const s of pendientes) {
        try {
          await firstValueFrom(this.http.post(apiUrl('/sesiones'), s));
        } catch (e) {
          // Sin red o error del servidor: se conserva para reintentar.
          if (
            e instanceof HttpErrorResponse &&
            e.status >= 400 &&
            e.status < 500 &&
            e.status !== 401
          ) {
            continue; // rechazo definitivo (datos inválidos): se descarta para no bloquear la cola
          }
          fallidas.push(s);
        }
      }
      this.cola.reemplazar(fallidas);
    } finally {
      this.enCurso = false;
    }
  }
}
