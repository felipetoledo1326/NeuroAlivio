export class PresionArterial {
  private constructor(
    readonly sistolica: number,
    readonly diastolica: number,
  ) {}

  static crear(sistolica: number, diastolica: number): PresionArterial | null {
    if (!(sistolica > 0 && diastolica > 0 && sistolica > diastolica)) return null;
    return new PresionArterial(sistolica, diastolica);
  }

  superaUmbral(sistolicaMax: number, diastolicaMax: number): boolean {
    return this.sistolica >= sistolicaMax || this.diastolica >= diastolicaMax;
  }

  toString(): string {
    return `${this.sistolica}/${this.diastolica}`;
  }
}
