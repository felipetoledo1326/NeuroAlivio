import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { AuthPort, Rol, Usuario } from '@domain/index';
import { LoginRequestDto, LoginResponseDto } from '../dtos/auth.dto';
import { apiUrl } from '../http/api-url';
import { TokenStorage } from './token-storage';

@Injectable()
export class AuthHttpAdapter extends AuthPort {
  private readonly http = inject(HttpClient);
  private readonly storage = inject(TokenStorage);

  async login(email: string, password: string): Promise<Usuario> {
    const body: LoginRequestDto = { email, password };
    const r = await firstValueFrom(this.http.post<LoginResponseDto>(apiUrl('/auth/login'), body));
    const usuario: Usuario = { nombre: r.nombre, rol: r.rol as Rol };
    this.storage.guardar(r.token, r.expiraEn, usuario);
    return usuario;
  }

  logout(): void {
    this.storage.limpiar();
  }

  usuarioActual(): Usuario | null {
    return this.storage.usuario();
  }
}
