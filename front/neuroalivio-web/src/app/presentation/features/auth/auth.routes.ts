import { Routes } from '@angular/router';

const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./login-page.component').then((m) => m.LoginPageComponent),
  },
];

export default routes;
