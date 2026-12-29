import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, from, switchMap, throwError } from 'rxjs';
import { SessionStore } from '../session.store';

export const tokenInterceptor: HttpInterceptorFn = (request, next) => {
  if (
    !request.url.startsWith('/api/') ||
    /^\/api\/auth\/(login|register|refresh)(\?|$)/.test(request.url)
  ) {
    return next(request);
  }
  const session = inject(SessionStore);
  const token = session.token;
  if (!token) return next(request);

  const send = (value: string) =>
    next(request.clone({ setHeaders: { Authorization: 'Bearer ' + value } }));
  return send(token).pipe(
    catchError((error) => {
      if (!(error instanceof HttpErrorResponse) || error.status !== 401)
        return throwError(() => error);
      return from(session.refresh(token)).pipe(switchMap(send));
    }),
  );
};
