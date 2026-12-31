import { provideHttpClient } from '@angular/common/http';
import { AuthApi } from '@auth/services/auth-api';
import { AuthTokens } from '@auth/services/auth-tokens';
import { vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { routes } from './app.routes';
import { App } from './app';

describe('App', () => {
  beforeAll(async () => {
    // Cargar el layout diferido antes de medir la navegación y el renderizado.
    await import('@layouts/admin-layout/admin-layout');
  }, 15000);

  const api = {
    profile: vi
      .fn()
      .mockResolvedValue({ id: '1', nombres: 'Ana', apellidoPaterno: 'Ruiz', roles: [] }),
    login: vi.fn().mockResolvedValue({ accessToken: 'access', refreshToken: 'refresh' }),
    register: vi.fn(),
  };

  afterEach(() => {
    sessionStorage.removeItem('presupuestos.session');
    vi.clearAllMocks();
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideRouter(routes), { provide: AuthApi, useValue: api }],
    }).compileComponents();
    TestBed.inject(AuthTokens).replace({
      accessToken: 'old',
      refreshToken: 'refresh',
      expiresIn: 60,
    });
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render title', async () => {
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl('/');
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Presupuestos');
  });

  it('shows the login without the sidebar and restores the layout on navigation', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    const page = fixture.nativeElement as HTMLElement;
    await router.navigateByUrl('/auth/login');
    await fixture.whenStable();
    expect(page.querySelector('aside')).toBeNull();
    expect(page.querySelector('h1')?.textContent).toContain('Iniciar sesión');
    page.querySelector('form')!.requestSubmit();
    await fixture.whenStable();
    expect(page.querySelector('#email-error')?.textContent).toContain('correo electrónico válido');
    expect(page.querySelector('#password-error')?.textContent).toContain('Ingresa tu contraseña');
    expect(page.querySelector('app-login #nombres')).toBeNull();
    expect(page.querySelector('app-login #password')?.getAttribute('autocomplete')).toBe(
      'current-password',
    );
    page.querySelector<HTMLAnchorElement>('app-login a[href^="/auth/register"]')!.click();
    await fixture.whenStable();
    expect(page.querySelector('app-register h1')?.textContent).toContain('Crear cuenta');
    expect(page.querySelector('app-register #nombres')).toBeTruthy();
    expect(page.querySelector('#password')?.getAttribute('autocomplete')).toBe('new-password');
    page.querySelector<HTMLAnchorElement>('app-register a[href^="/auth/login"]')!.click();
    await fixture.whenStable();
    expect(page.querySelector('app-login')).toBeTruthy();
    expect(page.querySelector('aside')).toBeNull();
    await router.navigateByUrl('/cuentas');
    await fixture.whenStable();
    expect(page.querySelector('aside')).toBeTruthy();
    expect(page.querySelector('header')?.textContent).toContain('Mis cuentas');
  });

  async function openForm(url: string) {
    TestBed.inject(AuthTokens).replace(null);
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl(url);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    function fill(id: string, value: string) {
      const field = page.querySelector<HTMLInputElement>('#' + id)!;
      field.value = value;
      field.dispatchEvent(new Event('input', { bubbles: true }));
    }
    fill('email', 'ana@example.org');
    fill('password', 'abc');
    const submit = () => page.querySelector('form')!.requestSubmit();
    return { fixture, page, router, fill, submit };
  }

  it('rechaza una contraseña débil y permite corregirla al registrarse', async () => {
    const { fixture, page, router, fill, submit } = await openForm(
      '/auth/register?returnUrl=/cuentas',
    );
    fill('nombres', 'Ana');
    submit();
    await fixture.whenStable();
    expect(page.querySelector('[role="alert"]')?.textContent).toContain('requisitos');
    expect(api.register).not.toHaveBeenCalled();
    fill('password', 'Abcde1!');
    submit();
    await fixture.whenStable();
    expect(api.register).toHaveBeenCalledOnce();
    expect(router.url).toContain('/auth/login?created=1');
    expect(router.parseUrl(router.url).queryParams['returnUrl']).toBe('/cuentas');
  });

  it('evita envíos duplicados y muestra el perfil en la ruta solicitada', async () => {
    const { fixture, page, router, submit } = await openForm('/cuentas');
    submit();
    submit();
    await fixture.whenStable();
    expect(api.login).toHaveBeenCalledOnce();
    expect(api.profile).toHaveBeenCalledOnce();
    expect(router.url).toBe('/cuentas');
    expect(page.querySelector('aside')?.textContent).toContain('Ana Ruiz');
    expect(page.querySelector('header')?.textContent).toContain('AR');
    TestBed.inject(AuthTokens).logout();
    await fixture.whenStable();
    expect(page.querySelector('aside')).toBeNull();
    expect(sessionStorage.getItem('presupuestos.session')).toBeNull();
  });

  it('descarta los tokens si falla la carga del perfil', async () => {
    api.profile.mockRejectedValueOnce(new Error());
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/cuentas');
    expect(router.url).toContain('/auth/login');
    expect(sessionStorage.getItem('presupuestos.session')).toBeNull();
  });
});
