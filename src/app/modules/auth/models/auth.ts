export interface Credentials {
  email: string;
  password: string;
}

export interface Registration extends Credentials {
  nombres: string;
}

export interface Tokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface ProfileData {
  nombres: string | null;
  apellidoPaterno: string | null;
  apellidoMaterno: string | null;
  fechaNacimiento: string | null;
}

export interface UserProfile extends ProfileData {
  id: string;
  email: string | null;
  emailConfirmed: boolean;
  edad: number | null;
  roles: string[];
}
