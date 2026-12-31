import { AuthApi } from './auth-api';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { vi } from 'vitest';
import { tokenInterceptor } from '@auth/interceptors/token.interceptor';
import { AuthTokens } from '@auth/services/auth-tokens';

describe('AuthTokens', () => {
  const key = 'presupuestos.session';
  const tokens = { accessToken: 'old', refreshToken: 'refresh', expiresIn: 60 };
  let auth: AuthTokens;
  let http: HttpTestingController;

  beforeEach(() => {
    sessionStorage.removeItem(key);
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([tokenInterceptor])),
        provideHttpClientTesting(),
        { provide: Router, useValue: { navigateByUrl: vi.fn() } },
      ],
    });
    auth = TestBed.inject(AuthTokens);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    sessionStorage.removeItem(key);
    http.verify();
  });

  it('envía el token al consultar el perfil', async () => {
    auth.replace(tokens);
    const profile = TestBed.inject(AuthApi).profile();
    const request = http.expectOne('/api/auth/profile');
    expect(request.request.headers.get('Authorization')).toBe('Bearer old');
    request.flush({ id: '1' });
    await profile;
  });

  it('comparte la renovación y reutiliza el nuevo token', async () => {
    auth.replace(tokens);
    const id = auth.sessionId();
    const pending = [auth.refresh('old', id), auth.refresh('old', id)];
    http.expectOne('/api/auth/refresh').flush({ ...tokens, accessToken: 'new' });
    expect(await Promise.all(pending)).toEqual(['new', 'new']);
    expect(await auth.refresh('old', id)).toBe('new');
  });

  it('una renovación tardía no restaura una sesión cerrada', async () => {
    auth.replace(tokens);
    const pending = auth.refresh('old', auth.sessionId());
    auth.logout();
    http.expectOne('/api/auth/refresh').flush({ ...tokens, accessToken: 'new' });
    await expect(pending).rejects.toThrow('Sesión finalizada');
    expect(sessionStorage.getItem(key)).toBeNull();
  });
});
