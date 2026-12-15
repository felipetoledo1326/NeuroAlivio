import { Routes } from '@angular/router';

const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pacientes-lista-page.component').then((m) => m.PacientesListaPageComponent),
  },
  {
    path: 'nuevo',
    loadComponent: () =>
      import('./paciente-nuevo-page.component').then((m) => m.PacienteNuevoPageComponent),
  },
  {
    path: ':id',
    loadComponent: () =>
      import('./paciente-ficha-page.component').then((m) => m.PacienteFichaPageComponent),
  },
];

export default routes;
