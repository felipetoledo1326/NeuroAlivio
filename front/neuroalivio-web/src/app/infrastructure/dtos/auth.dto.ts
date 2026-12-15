export interface LoginRequestDto {
  email: string;
  password: string;
}

export interface LoginResponseDto {
  token: string;
  expiraEn: string;
  nombre: string;
  rol: string;
}
