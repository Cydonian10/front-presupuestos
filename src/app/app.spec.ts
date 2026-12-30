import { provideHttpClient } from '@angular/common/http';
import { AuthStore } from './modules/auth/state/auth.store';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { routes } from './app.routes';
import { App } from './app';

describe('App', () => {
  beforeAll(async () => {
    // Cargar el layout diferido antes de medir la navegación y el renderizado.
    await import('./layout/layout');
  }, 15000);

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideHttpClient(),
        provideRouter(routes),
        {
          provide: AuthStore,
          useValue: {
            loadProfile: async () => true,
            user: () => null,
            initials: () => 'G',
            name: () => 'Gabriel',
          },
        },
      ],
    }).compileComponents();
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
    await router.navigateByUrl('/auth/register');
    await fixture.whenStable();
    expect(page.querySelector('h1')?.textContent).toContain('Crear cuenta');
    expect(page.querySelector('aside')).toBeNull();
    await router.navigateByUrl('/cuentas');
    await fixture.whenStable();
    expect(page.querySelector('aside')).toBeTruthy();
    expect(page.querySelector('header')?.textContent).toContain('Mis cuentas');
  });
});
