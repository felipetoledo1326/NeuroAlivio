import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { TokenStorage } from './token-storage';

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const storage = inject(TokenStorage);
  const router = inject(Router);
  const token = storage.token();
  const salida = token ? next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })) : next(req);
  return salida.pipe(
    catchError((e: unknown) => {
      // Token vencido o revocado en medio de la sesión: volver a ingresar. Los 401 de /auth son credenciales erróneas.
      if (e instanceof HttpErrorResponse && e.status === 401 && token && !req.url.includes('/auth/')) {
        storage.limpiar();
        void router.navigateByUrl('/login?expirada=1');
      }
      return throwError(() => e);
    }),
  );
};
