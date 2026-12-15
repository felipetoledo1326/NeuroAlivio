import { Injectable, NgZone, inject } from '@angular/core';

/**
 * Cierre de sesión por inactividad (Configuración → Seguridad). Se mide con un plazo absoluto y no con un temporizador largo,
 * para que también se cumpla si el equipo estuvo suspendido.
 */
@Injectable({ providedIn: 'root' })
export class InactividadService {
  private readonly zona = inject(NgZone);
  private readonly eventos = ['pointerdown', 'keydown', 'scroll', 'touchstart'] as const;
  private limiteMs = 0;
  private ultimaActividad = Date.now();
  private intervalo: ReturnType<typeof setInterval> | null = null;
  private alVencer: (() => void) | null = null;
  private readonly marcar = (): void => {
    this.ultimaActividad = Date.now();
  };

  iniciar(minutos: number, alVencer: () => void): void {
    this.detener();
    if (!(minutos > 0)) return;
    this.limiteMs = minutos * 60_000;
    this.alVencer = alVencer;
    this.ultimaActividad = Date.now();
    this.zona.runOutsideAngular(() => {
      for (const e of this.eventos) window.addEventListener(e, this.marcar, { passive: true });
      this.intervalo = setInterval(() => this.revisar(), 5_000);
    });
  }

  detener(): void {
    for (const e of this.eventos) window.removeEventListener(e, this.marcar);
    if (this.intervalo) clearInterval(this.intervalo);
    this.intervalo = null;
    this.alVencer = null;
  }

  private revisar(): void {
    if (Date.now() - this.ultimaActividad < this.limiteMs) return;
    const cb = this.alVencer;
    this.detener();
    if (cb) this.zona.run(cb);
  }
}
