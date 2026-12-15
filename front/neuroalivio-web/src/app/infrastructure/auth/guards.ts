import { CanMatchFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { Rol } from '@domain/index';
import { TokenStorage } from './token-storage';

/** Exige sesión iniciada. */
export const autenticadoGuard: CanMatchFn = () => {
  const storage = inject(TokenStorage);
  return storage.token() ? true : inject(Router).createUrlTree(['/login']);
};

/** Exige que el usuario tenga alguno de los roles indicados. */
export const rolGuard =
  (...roles: Rol[]): CanMatchFn =>
  () => {
    const u = inject(TokenStorage).usuario();
    return u && roles.includes(u.rol) ? true : inject(Router).createUrlTree(['/agenda']);
  };
