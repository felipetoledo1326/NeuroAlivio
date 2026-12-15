import { Routes } from '@angular/router';
import { autenticadoGuard, rolGuard } from '@infrastructure/auth/guards';
import { Rol } from '@domain/index';

const clinico = rolGuard(Rol.Administrador, Rol.Kinesiologo);

export const routes: Routes = [
  {
    path: 'login',
    loadChildren: () => import('@presentation/features/auth/auth.routes'),
  },
  {
    path: '',
    canMatch: [autenticadoGuard],
    loadComponent: () =>
      import('@presentation/layout/shell.component').then((m) => m.ShellComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'panel' },
      {
        path: 'panel',
        canMatch: [clinico],
        loadChildren: () => import('@presentation/features/panel/panel.routes'),
      },
      {
        path: 'pacientes',
        canMatch: [clinico],
        loadChildren: () => import('@presentation/features/pacientes/pacientes.routes'),
      },
      {
        path: 'sesiones',
        canMatch: [clinico],
        loadChildren: () => import('@presentation/features/sesiones/sesiones.routes'),
      },
      {
        path: 'reportes',
        canMatch: [clinico],
        loadChildren: () => import('@presentation/features/reportes/reportes.routes'),
      },
      { path: 'agenda', loadChildren: () => import('@presentation/features/agenda/agenda.routes') },
      {
        path: 'configuracion',
        canMatch: [clinico],
        loadChildren: () => import('@presentation/features/configuracion/configuracion.routes'),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
