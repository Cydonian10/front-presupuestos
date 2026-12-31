import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Credentials, Registration, Tokens, UserProfile, ProfileData } from '@auth/interfaces/auth';

import { firstValueFrom } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthApi {
  private readonly http = inject(HttpClient);
  private readonly url = '/api/auth';

  login(credentials: Credentials) {
    return firstValueFrom(this.http.post<Tokens>(this.url + '/login', credentials));
  }

  register(data: Registration) {
    return firstValueFrom(this.http.post<void>(this.url + '/register', data));
  }

  refresh(refreshToken: string) {
    return firstValueFrom(this.http.post<Tokens>(this.url + '/refresh', { refreshToken }));
  }

  profile() {
    return firstValueFrom(this.http.get<UserProfile>(this.url + '/profile'));
  }

  updateProfile(data: ProfileData) {
    return firstValueFrom(this.http.put<UserProfile>(this.url + '/profile', data));
  }
}
