import { HttpErrorResponse } from '@angular/common/http';

interface ApiProblem {
  title?: string;
  detail?: string;
  code?: string;
  errors?: Record<string, string[]>;
}

export class AuthError extends Error {}

export function authMessage(error: unknown): string {
  if (error instanceof AuthError) return error.message;
  if (!(error instanceof HttpErrorResponse)) return 'No se pudo completar la operación.';
  if (!error.status || error.status >= 500)
    return 'No se pudo conectar con el servidor. Inténtalo de nuevo.';
  const problem: ApiProblem = error.error ?? {};
  if (error.status === 401)
    return problem.detail === 'LockedOut'
      ? 'Cuenta bloqueada temporalmente. Inténtalo más tarde.'
      : 'Revisa tu correo y contraseña.';
  const fields = problem.errors ?? {};
  if (fields['DuplicateEmail'] || fields['DuplicateUserName'])
    return 'Ese correo ya está registrado. Inicia sesión.';
  if (Object.keys(fields).some((key) => key.startsWith('Password')))
    return 'Revisa los requisitos de la contraseña.';
  if (fields['InvalidUserName'] || fields['InvalidEmail'])
    return 'Ingresa un correo electrónico válido.';
  return (
    Object.values(fields).flat()[0] || problem.detail || 'Revisa los datos e inténtalo de nuevo.'
  );
}
