import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { vi } from 'vitest';
import { AuthApi } from '../services/auth-api';
import { AuthStore } from '../state/auth.store';
import { LoginFacade } from './login.facade';

function setup(register: boolean) {
  const api = { register: vi.fn() };
  const auth = { login: vi.fn() };
  const router = { navigate: vi.fn(), navigateByUrl: vi.fn() };
  const snapshot = { data: { register }, queryParams: { returnUrl: '/cuentas' } };
  TestBed.configureTestingModule({
    providers: [
      LoginFacade,
      { provide: AuthApi, useValue: api },
      { provide: AuthStore, useValue: auth },
      { provide: Router, useValue: router },
      { provide: ActivatedRoute, useValue: { snapshot } },
    ],
  });
  return { facade: TestBed.inject(LoginFacade), api, auth, router };
}

describe('LoginFacade', () => {
  const data = { nombres: 'Ana', email: 'ana@example.org', password: 'abc' };

  it('rechaza una contraseña débil solo en el registro y permite corregirla', async () => {
    const { facade, api, router } = setup(true);
    await facade.submit(data);
    expect(facade.error()).toContain('requisitos');
    expect(api.register).not.toHaveBeenCalled();
    expect(facade.busy()).toBe(false);
    await facade.submit({ ...data, password: 'Abcde1!' });
    expect(facade.error()).toBe('');
    expect(api.register).toHaveBeenCalledOnce();
    expect(router.navigate).toHaveBeenCalledWith(['/auth/login'], {
      queryParams: { created: 1, returnUrl: '/cuentas' },
    });
  });

  it('evita envíos duplicados y vuelve a la página solicitada al ingresar', async () => {
    const { facade, auth, router } = setup(false);
    await Promise.all([facade.submit(data), facade.submit(data)]);
    expect(auth.login).toHaveBeenCalledOnce();
    expect(router.navigateByUrl).toHaveBeenCalledWith('/cuentas', { replaceUrl: true });
  });
});
