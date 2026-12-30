import { computed, inject, Injectable, linkedSignal } from '@angular/core';
import { Credentials, ProfileData, UserProfile } from '../models/auth';
import { AuthApi } from '../services/auth-api';
import { AuthTokens } from '../services/auth-tokens';
import { AuthError } from '../utils/auth-message';

@Injectable({ providedIn: 'root' })
export class AuthStore {
  private readonly api = inject(AuthApi);
  private readonly tokens = inject(AuthTokens);

  // Al cambiar de sesión se descarta el perfil anterior. Renovar el token conserva el perfil.
  private readonly account = linkedSignal({
    source: this.tokens.sessionId,
    computation: (): UserProfile | null => null,
  });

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

  async login({ email, password }: Credentials) {
    const id = this.tokens.sessionId();
    const tokens = await this.api.login({ email: email.trim(), password });
    if (id !== this.tokens.sessionId()) throw new AuthError('Sesión finalizada');
    this.tokens.replace(tokens);
    if (!(await this.loadProfile())) throw new AuthError('Sesión finalizada');
  }

  async loadProfile(): Promise<boolean> {
    if (!this.tokens.accessToken) return false;
    if (this.user()) return true;

    const id = this.tokens.sessionId();

    try {
      const profile = await this.api.profile();
      if (id !== this.tokens.sessionId()) return false;
      this.account.set(profile);
      return true;
    } catch (error) {
      if (id === this.tokens.sessionId()) this.tokens.replace(null);
      throw error;
    }
  }

  async updateProfile(data: ProfileData) {
    const id = this.tokens.sessionId();
    if (!data.nombres?.trim()) throw new AuthError('Ingresa tus nombres.');
    const profile = await this.api.updateProfile({
      ...data,
      fechaNacimiento: data.fechaNacimiento || null,
    });
    if (id === this.tokens.sessionId() && profile.id === this.user()?.id) {
      this.account.set(profile);
    }
  }

  logout() {
    this.tokens.logout();
  }
}
