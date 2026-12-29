import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AuthApi } from '../features/auth/services/auth.api';
import { Credentials, ProfileData, Tokens, UserProfile } from './interfaces/auth';

const key = 'presupuestos.session';

function restore(): Tokens | null {
  try {
    const tokens = JSON.parse(sessionStorage.getItem(key) ?? 'null');
    return tokens?.accessToken && tokens?.refreshToken ? tokens : null;
  } catch {
    return null;
  }
}

@Injectable({ providedIn: 'root' })
export class SessionStore {
  private readonly api = inject(AuthApi);
  private readonly router = inject(Router);
  private readonly account = signal<UserProfile | null>(null);
  private tokens = restore();
  private refreshing?: Promise<string>;
  readonly user = this.account.asReadonly();
  readonly name = computed(() => {
    const user = this.user();
    return (
      [user?.nombres, user?.apellidoPaterno, user?.apellidoMaterno].filter(Boolean).join(' ') ||
      user?.email ||
      'Mi perfil'
    );
  });
  readonly initials = computed(() => {
    const user = this.user();
    const [first, second] = this.name().trim().split(/\s+/);
    return (first.charAt(0) + (user?.apellidoPaterno || second || '').charAt(0)).toUpperCase();
  });

  get token() {
    return this.tokens?.accessToken;
  }

  private save(tokens: Tokens | null) {
    this.tokens = tokens;
    try {
      if (tokens) sessionStorage.setItem(key, JSON.stringify(tokens));
      else sessionStorage.removeItem(key);
    } catch {
      // La sesión funciona en memoria si el navegador bloquea el almacenamiento.
    }
  }

  async login(credentials: Credentials) {
    const tokens = await firstValueFrom(this.api.login(credentials));
    this.save(tokens);
    this.account.set(null);
    try {
      await this.loadProfile();
    } catch (error) {
      this.clear();
      throw error;
    }
  }

  async loadProfile() {
    if (!this.token) return false;
    if (!this.user()) {
      const profile = await firstValueFrom(this.api.profile());
      if (this.token) this.account.set(profile);
    }
    return !!this.user();
  }

  async update(data: ProfileData) {
    const profile = await firstValueFrom(this.api.updateProfile(data));
    if (profile.id === this.user()?.id) this.account.set(profile);
  }

  refresh(expired: string): Promise<string> {
    const previous = this.tokens;
    if (!previous) return Promise.reject(new Error('Sesión finalizada'));
    if (expired !== previous.accessToken) return Promise.resolve(previous.accessToken);
    if (!this.refreshing) {
      this.refreshing = firstValueFrom(this.api.refresh(previous.refreshToken))
        .then((tokens) => {
          if (this.tokens !== previous) throw new Error('Sesión finalizada');
          this.save(tokens);
          return tokens.accessToken;
        })
        .catch((error) => {
          if (this.tokens === previous) this.logout();
          throw error;
        })
        .finally(() => {
          this.refreshing = undefined;
        });
    }
    return this.refreshing;
  }

  clear() {
    this.save(null);
    this.account.set(null);
  }

  logout() {
    this.clear();
    void this.router.navigateByUrl('/auth/login', { replaceUrl: true });
  }
}
