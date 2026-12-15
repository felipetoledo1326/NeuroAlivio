import { TestBed } from '@angular/core/testing';
import { InactividadService } from './inactividad.service';

describe('InactividadService', () => {
  let svc: InactividadService;
  let cierres: number;

  beforeEach(() => {
    jasmine.clock().install();
    jasmine.clock().mockDate(new Date(2026, 0, 1, 10, 0, 0));
    svc = TestBed.inject(InactividadService);
    cierres = 0;
  });
  afterEach(() => {
    svc.detener();
    jasmine.clock().uninstall();
  });

  it('cierra la sesión al cumplirse el plazo sin actividad', () => {
    svc.iniciar(10, () => cierres++);
    jasmine.clock().tick(9 * 60_000);
    expect(cierres).toBe(0);
    jasmine.clock().tick(2 * 60_000);
    expect(cierres).toBe(1);
  });

  it('la actividad reinicia el plazo', () => {
    svc.iniciar(10, () => cierres++);
    jasmine.clock().tick(9 * 60_000);
    window.dispatchEvent(new Event('pointerdown'));
    jasmine.clock().tick(9 * 60_000);
    expect(cierres).toBe(0);
    jasmine.clock().tick(2 * 60_000);
    expect(cierres).toBe(1);
  });

  it('con 0 minutos no se activa y detener cancela el cierre', () => {
    svc.iniciar(0, () => cierres++);
    jasmine.clock().tick(24 * 60 * 60_000);
    expect(cierres).toBe(0);
    svc.iniciar(5, () => cierres++);
    svc.detener();
    jasmine.clock().tick(10 * 60_000);
    expect(cierres).toBe(0);
  });
});
