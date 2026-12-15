import { TestBed } from '@angular/core/testing';
import { Activacion2Fa, AuthPort, Configuracion2Fa, ResultadoLogin, Rol, Usuario } from '@domain/index';
import { AuthStore } from './auth.store';

const usuario: Usuario = { nombre: 'Ana', rol: Rol.Administrador };

class AuthFalso extends AuthPort {
  respuesta: ResultadoLogin = { estado: 'ok', usuario };
  falla = false;
  codigos: (string | undefined)[] = [];
  async login(_e: string, _p: string, codigo?: string): Promise<ResultadoLogin> {
    this.codigos.push(codigo);
    if (this.falla) throw new Error('401');
    return codigo ? { estado: 'ok', usuario } : this.respuesta;
  }
  async preparar2Fa(): Promise<Configuracion2Fa> { return { clave: 'ABC', uriOtpauth: 'otpauth://totp/x' }; }
  async activar2Fa(): Promise<Activacion2Fa> { return { usuario, codigosRecuperacion: ['a-1', 'b-2'] }; }
  logout(): void { /* nada */ }
  usuarioActual(): Usuario | null { return null; }
}

describe('AuthStore (verificación en dos pasos)', () => {
  let auth: AuthFalso;
  let store: AuthStore;

  beforeEach(() => {
    auth = new AuthFalso();
    TestBed.configureTestingModule({ providers: [{ provide: AuthPort, useValue: auth }] });
    store = TestBed.inject(AuthStore);
  });

  it('login normal termina con sesión', async () => {
    expect(await store.login('a@b.c', 'x')).toBeTrue();
    expect(store.usuario()).toEqual(usuario);
    expect(store.paso()).toBe('credenciales');
  });

  it('si pide código, pasa al paso de código y lo reenvía con las mismas credenciales', async () => {
    auth.respuesta = { estado: 'requiereCodigo' };
    expect(await store.login('a@b.c', 'x')).toBeFalse();
    expect(store.paso()).toBe('codigo');
    expect(await store.enviarCodigo('123456')).toBeTrue();
    expect(auth.codigos).toEqual([undefined, '123456']);
    expect(store.usuario()).toEqual(usuario);
  });

  it('si falta configurar, prepara la clave y luego muestra los códigos de recuperación una vez', async () => {
    auth.respuesta = { estado: 'requiereConfiguracion2Fa' };
    expect(await store.login('a@b.c', 'x')).toBeFalse();
    expect(store.paso()).toBe('configurar2fa');
    expect(store.config2fa()?.clave).toBe('ABC');
    await store.activar2Fa('123456');
    expect(store.paso()).toBe('recuperacion');
    expect(store.codigosRecuperacion()).toEqual(['a-1', 'b-2']);
    store.finalizarRecuperacion();
    expect(store.codigosRecuperacion()).toEqual([]);
    expect(store.paso()).toBe('credenciales');
  });

  it('credenciales o código erróneos muestran error', async () => {
    auth.falla = true;
    expect(await store.login('a@b.c', 'mala')).toBeFalse();
    expect(store.error()).toBe('Credenciales inválidas.');
  });
});
