/** Value object RUT chileno con validación de dígito verificador (módulo 11). */
export class Rut {
  private constructor(
    readonly numero: number,
    readonly dv: string,
  ) {}

  static calcularDv(numero: number): string {
    let suma = 0;
    let factor = 2;
    for (let n = numero; n > 0; n = Math.floor(n / 10)) {
      suma += (n % 10) * factor;
      factor = factor === 7 ? 2 : factor + 1;
    }
    const r = 11 - (suma % 11);
    return r === 11 ? '0' : r === 10 ? 'K' : String(r);
  }

  /** Devuelve null si el formato o el dígito verificador son inválidos. */
  static crear(texto: string): Rut | null {
    const limpio = texto.replace(/[.\s-]/g, '').toUpperCase();
    if (!/^\d{7,8}[\dK]$/.test(limpio)) return null;
    const numero = Number(limpio.slice(0, -1));
    const dv = limpio.slice(-1);
    return Rut.calcularDv(numero) === dv ? new Rut(numero, dv) : null;
  }

  static esValido(texto: string): boolean {
    return Rut.crear(texto) !== null;
  }

  toString(): string {
    const cuerpo = String(this.numero).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return `${cuerpo}-${this.dv}`;
  }
}
