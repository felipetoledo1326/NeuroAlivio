/** Escala visual análoga de dolor, entero 0-10. */
export class Eva {
  private constructor(readonly valor: number) {}

  static crear(valor: number): Eva | null {
    return Number.isInteger(valor) && valor >= 0 && valor <= 10 ? new Eva(valor) : null;
  }
}
