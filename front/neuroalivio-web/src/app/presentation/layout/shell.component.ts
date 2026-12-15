import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthStore } from '@application/state';
import { Rol } from '@domain/enums';

interface ItemMenu {
  ruta: string;
  etiqueta: string;
  icono: string;
  soloClinico: boolean;
}

const ITEMS: ItemMenu[] = [
  { ruta: '/panel', etiqueta: 'Panel', icono: '◧', soloClinico: true },
  { ruta: '/pacientes', etiqueta: 'Pacientes', icono: '☺', soloClinico: true },
  { ruta: '/reportes', etiqueta: 'Reportes', icono: '▤', soloClinico: true },
  { ruta: '/agenda', etiqueta: 'Agenda', icono: '▦', soloClinico: false },
  { ruta: '/configuracion', etiqueta: 'Configuración', icono: '⚙', soloClinico: true },
];

@Component({
  selector: 'app-shell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './shell.component.html',
  styleUrl: './shell.component.scss',
})
export class ShellComponent {
  private readonly auth = inject(AuthStore);
  private readonly router = inject(Router);

  protected readonly usuario = this.auth.usuario;
  protected readonly items = computed(() => {
    const esRecepcion = this.usuario()?.rol === Rol.Recepcion;
    return ITEMS.filter((i) => !(esRecepcion && i.soloClinico));
  });

  protected salir(): void {
    this.auth.logout();
    void this.router.navigateByUrl('/login');
  }
}
