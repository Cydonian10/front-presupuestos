import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, from, switchMap, throwError } from 'rxjs';
import { AuthTokens } from '@auth/services/auth-tokens';

export const tokenInterceptor: HttpInterceptorFn = (request, next) => {
  if (
    !request.url.startsWith('/api/') ||
    /^\/api\/auth\/(login|register|refresh)(\?|$)/.test(request.url)
  ) {
    return next(request);
  }
  const tokens = inject(AuthTokens);
  const id = tokens.sessionId();
  const token = tokens.accessToken;
  if (!token) return next(request);

  const send = (value: string) =>
    next(request.clone({ setHeaders: { Authorization: 'Bearer ' + value } }));
  return send(token).pipe(
    catchError((error) => {
      if (!(error instanceof HttpErrorResponse) || error.status !== 401)
        return throwError(() => error);
      return from(tokens.refresh(token, id)).pipe(switchMap(send));
    }),
  );
};
