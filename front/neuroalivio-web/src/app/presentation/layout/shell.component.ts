import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthStore, ConfiguracionStore } from '@application/state';
import { InactividadService } from './inactividad.service';
import { Rol } from '@domain/enums';

interface ItemMenu {
  ruta: string;
  etiqueta: string;
  soloClinico: boolean;
}

const ITEMS: ItemMenu[] = [
  { ruta: '/panel', etiqueta: 'Panel', soloClinico: true },
  { ruta: '/pacientes', etiqueta: 'Pacientes', soloClinico: true },
  { ruta: '/reportes', etiqueta: 'Reportes', soloClinico: true },
  { ruta: '/agenda', etiqueta: 'Agenda', soloClinico: false },
  { ruta: '/configuracion', etiqueta: 'Configuración', soloClinico: true },
];

@Component({
  selector: 'app-shell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './shell.component.html',
  styleUrl: './shell.component.scss',
})
export class ShellComponent implements OnInit, OnDestroy {
  private readonly auth = inject(AuthStore);
  private readonly router = inject(Router);
  private readonly configuracion = inject(ConfiguracionStore);
  private readonly inactividad = inject(InactividadService);

  protected readonly usuario = this.auth.usuario;
  protected readonly items = computed(() => {
    const esRecepcion = this.usuario()?.rol === Rol.Recepcion;
    return ITEMS.filter((i) => !(esRecepcion && i.soloClinico));
  });

  protected readonly iniciales = computed(() => {
    const p = (this.usuario()?.nombre ?? '').split(/\s+/).filter(Boolean);
    return ((p[0]?.[0] ?? '') + ((p.length >= 3 ? p[2] : p[1])?.[0] ?? '')).toUpperCase();
  });
  protected readonly rolEtiqueta = computed(() => {
    switch (this.usuario()?.rol) {
      case Rol.Administrador: return 'Administradora';
      case Rol.Kinesiologo: return 'Kinesióloga';
      default: return 'Recepción';
    }
  });

  ngOnInit(): void {
    // La configuración (visible para todos los roles) trae el plazo de cierre por inactividad.
    void this.configuracion.cargar().then(() => {
      const min = this.configuracion.config()?.cierreInactividadMin;
      if (min) this.inactividad.iniciar(min, () => this.cerrarPorInactividad());
    });
  }

  ngOnDestroy(): void {
    this.inactividad.detener();
  }

  private cerrarPorInactividad(): void {
    this.auth.logout();
    void this.router.navigateByUrl('/login?inactividad=1');
  }

  protected salir(): void {
    this.inactividad.detener();
    this.auth.logout();
    void this.router.navigateByUrl('/login');
  }
}
