import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthStore } from '../state/auth.store';

export const sessionGuard: CanActivateFn = async (_, state) => {
  const auth = inject(AuthStore);
  const router = inject(Router);
  try {
    if (await auth.loadProfile()) return true;
  } catch {
    // Redirigir al login conservando la ruta solicitada.
  }
  return router.createUrlTree(['/auth/login'], { queryParams: { returnUrl: state.url } });
};
