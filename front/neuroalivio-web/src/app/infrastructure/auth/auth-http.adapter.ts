import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Activacion2Fa, AuthPort, Configuracion2Fa, ResultadoLogin, Rol, Usuario } from '@domain/index';
import {
  Activar2FaResponseDto,
  Configuracion2FaDto,
  LoginRequestDto,
  LoginResponseDto,
} from '../dtos/auth.dto';
import { apiUrl } from '../http/api-url';
import { TokenStorage } from './token-storage';

@Injectable()
export class AuthHttpAdapter extends AuthPort {
  private readonly http = inject(HttpClient);
  private readonly storage = inject(TokenStorage);

  async login(email: string, password: string, codigo?: string): Promise<ResultadoLogin> {
    const body: LoginRequestDto = { email, password, ...(codigo ? { codigo } : {}) };
    const r = await firstValueFrom(this.http.post<LoginResponseDto>(apiUrl('/auth/login'), body));
    if (r.requiereConfiguracion2Fa) return { estado: 'requiereConfiguracion2Fa' };
    if (r.requiereCodigo) return { estado: 'requiereCodigo' };
    return { estado: 'ok', usuario: this.guardar(r) };
  }

  preparar2Fa(email: string, password: string): Promise<Configuracion2Fa> {
    return firstValueFrom(
      this.http.post<Configuracion2FaDto>(apiUrl('/auth/2fa/preparar'), { email, password }),
    );
  }

  async activar2Fa(email: string, password: string, codigo: string): Promise<Activacion2Fa> {
    const r = await firstValueFrom(
      this.http.post<Activar2FaResponseDto>(apiUrl('/auth/2fa/activar'), { email, password, codigo }),
    );
    return { usuario: this.guardar(r.login), codigosRecuperacion: r.codigosRecuperacion };
  }

  logout(): void {
    this.storage.limpiar();
  }

  usuarioActual(): Usuario | null {
    return this.storage.usuario();
  }

  private guardar(r: LoginResponseDto): Usuario {
    const usuario: Usuario = { nombre: r.nombre, rol: r.rol as Rol };
    this.storage.guardar(r.token, r.expiraEn, usuario);
    return usuario;
  }
}
