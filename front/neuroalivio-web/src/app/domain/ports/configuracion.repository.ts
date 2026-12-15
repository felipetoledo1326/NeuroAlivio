import { Configuracion, UmbralAlerta } from '../models';

export abstract class ConfiguracionRepository {
  abstract obtener(): Promise<Configuracion>;
  /** Lanza ErrorValidacion si el back rechaza los datos. */
  abstract guardar(c: Configuracion): Promise<Configuracion>;
  abstract actualizarUmbral(clave: string, valor: number): Promise<UmbralAlerta>;
}
