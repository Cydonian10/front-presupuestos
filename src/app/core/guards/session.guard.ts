import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SessionStore } from '../session.store';

export const sessionGuard: CanActivateFn = async (_, state) => {
  const session = inject(SessionStore);
  const router = inject(Router);
  try {
    if (await session.loadProfile()) return true;
  } catch {
    session.clear();
  }
  return router.createUrlTree(['/auth/login'], { queryParams: { returnUrl: state.url } });
};
