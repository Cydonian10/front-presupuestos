import { inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Tokens } from '../models/auth';
import { AuthError } from '../utils/auth-message';
import { AuthApi } from './auth-api';

@Injectable({ providedIn: 'root' })
export class AuthTokens {
  private readonly api = inject(AuthApi);
  private readonly router = inject(Router);
  private readonly key = 'presupuestos.session';
  private tokens = this.restore();
  private refreshing?: Promise<string>;
  private readonly generation = signal(0);
  readonly sessionId = this.generation.asReadonly();

  get accessToken() {
    return this.tokens?.accessToken;
  }

  replace(tokens: Tokens | null) {
    this.refreshing = undefined;
    this.generation.update((id) => id + 1);
    this.save(tokens);
  }

  logout() {
    this.replace(null);
    void this.router.navigateByUrl('/auth/login', { replaceUrl: true });
  }

  async refresh(expired: string, id: number): Promise<string> {
    if (!this.tokens || id !== this.sessionId()) throw new AuthError('Sesión finalizada');
    if (expired !== this.accessToken) return this.tokens.accessToken;

    // Las respuestas 401 simultáneas comparten una sola petición.
    this.refreshing ??= this.renew(this.tokens.refreshToken, id);
    return this.refreshing;
  }

  private async renew(refreshToken: string, id: number) {
    try {
      const tokens = await this.api.refresh(refreshToken);
      if (id !== this.sessionId()) throw new AuthError('Sesión finalizada');
      this.save(tokens);
      return tokens.accessToken;
    } catch (error) {
      if (id === this.sessionId()) this.logout();
      throw error;
    } finally {
      if (id === this.sessionId()) this.refreshing = undefined;
    }
  }

  private restore(): Tokens | null {
    try {
      const tokens = JSON.parse(sessionStorage.getItem(this.key) ?? 'null');
      return tokens?.accessToken && tokens?.refreshToken ? tokens : null;
    } catch {
      return null;
    }
  }

  private save(tokens: Tokens | null) {
    this.tokens = tokens;
    try {
      if (tokens) sessionStorage.setItem(this.key, JSON.stringify(tokens));
      else sessionStorage.removeItem(this.key);
    } catch {
      // La sesión funciona en memoria si el navegador bloquea el almacenamiento.
    }
  }
}
