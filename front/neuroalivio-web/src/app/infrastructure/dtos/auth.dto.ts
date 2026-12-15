export interface LoginRequestDto {
  email: string;
  password: string;
  codigo?: string;
}

export interface LoginResponseDto {
  token: string;
  expiraEn: string;
  nombre: string;
  rol: string;
  requiereCodigo?: boolean;
  requiereConfiguracion2Fa?: boolean;
}

export interface Configuracion2FaDto {
  clave: string;
  uriOtpauth: string;
}

export interface Activar2FaResponseDto {
  login: LoginResponseDto;
  codigosRecuperacion: string[];
}
