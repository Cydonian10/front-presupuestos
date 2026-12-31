import { inject } from '@angular/core';
import { RedirectCommand, ResolveFn, Router } from '@angular/router';
import { UserProfile } from '@auth/interfaces/auth';
import { AuthApi } from '@auth/services/auth-api';
import { AuthTokens } from '@auth/services/auth-tokens';

export const profileResolver: ResolveFn<UserProfile> = async (_, state) => {
  const tokens = inject(AuthTokens);
  const api = inject(AuthApi);
  const router = inject(Router);
  const id = tokens.sessionId();
  if (tokens.accessToken) {
    try {
      const profile = await api.profile();
      if (id === tokens.sessionId()) return profile;
    } catch {
      if (id === tokens.sessionId()) tokens.replace(null);
    }
  }
  return new RedirectCommand(
    router.createUrlTree(['/auth/login'], { queryParams: { returnUrl: state.url } }),
  );
};
