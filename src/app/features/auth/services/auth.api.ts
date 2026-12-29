import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  Credentials,
  Registration,
  Tokens,
  UserProfile,
  ProfileData,
} from '../../../core/interfaces/auth';

@Injectable({ providedIn: 'root' })
export class AuthApi {
  private readonly http = inject(HttpClient);
  private readonly url = '/api/auth';

  login(credentials: Credentials) {
    return this.http.post<Tokens>(this.url + '/login', credentials);
  }

  register(data: Registration) {
    return this.http.post<void>(this.url + '/register', data);
  }

  refresh(refreshToken: string) {
    return this.http.post<Tokens>(this.url + '/refresh', { refreshToken });
  }

  profile() {
    return this.http.get<UserProfile>(this.url + '/profile');
  }

  updateProfile(data: ProfileData) {
    return this.http.put<UserProfile>(this.url + '/profile', data);
  }
}
