import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { vi } from 'vitest';
import { AuthStore } from './auth.store';
import { tokenInterceptor } from '../interceptors/token.interceptor';
import { AuthTokens } from '../services/auth-tokens';

describe('AuthStore', () => {
  const key = 'presupuestos.session';
  const tokens = { accessToken: 'old', refreshToken: 'refresh', expiresIn: 60 };
  const credentials = { email: 'ana@example.org', password: 'abc' };
  let auth: AuthStore;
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
    auth = TestBed.inject(AuthStore);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    sessionStorage.removeItem(key);
    http.verify();
  });

  async function startLogin() {
    const login = auth.login(credentials);
    http.expectOne('/api/auth/login').flush(tokens);
    await Promise.resolve();
    const profile = http.expectOne('/api/auth/profile');
    expect(profile.request.headers.get('Authorization')).toBe('Bearer old');
    return { login, profile };
  }

  it('muestra el perfil al ingresar y lo borra al salir', async () => {
    const { login, profile } = await startLogin();
    profile.flush({ id: '1', nombres: 'Ana', apellidoPaterno: 'Ruiz' });
    await login;
    expect(auth.name()).toBe('Ana Ruiz');
    expect(auth.initials()).toBe('AR');
    auth.logout();
    expect(auth.user()).toBeNull();
    expect(sessionStorage.getItem(key)).toBeNull();
  });

  it('descarta los tokens si falla la carga inicial del perfil', async () => {
    const { login, profile } = await startLogin();
    profile.flush(null, { status: 500, statusText: 'Error' });
    await expect(login).rejects.toMatchObject({ status: 500 });
    expect(await auth.loadProfile()).toBe(false);
    expect(sessionStorage.getItem(key)).toBeNull();
  });

  it('comparte la renovación y reutiliza el nuevo token', async () => {
    const store = TestBed.inject(AuthTokens);
    store.replace(tokens);
    const id = store.sessionId();
    const pending = [store.refresh('old', id), store.refresh('old', id)];
    http.expectOne('/api/auth/refresh').flush({ ...tokens, accessToken: 'new' });
    expect(await Promise.all(pending)).toEqual(['new', 'new']);
    expect(await store.refresh('old', id)).toBe('new');
  });

  it('una renovación tardía no restaura una sesión cerrada', async () => {
    const store = TestBed.inject(AuthTokens);
    store.replace(tokens);
    const pending = store.refresh('old', store.sessionId());
    auth.logout();
    http.expectOne('/api/auth/refresh').flush({ ...tokens, accessToken: 'new' });
    await expect(pending).rejects.toThrow('Sesión finalizada');
    expect(sessionStorage.getItem(key)).toBeNull();
  });
});
