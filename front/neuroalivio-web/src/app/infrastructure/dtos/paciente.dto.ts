export interface PacienteDto {
  id: string;
  nombreCompleto: string;
  rut: string;
  fechaNacimiento: string;
  sexo: string;
  telefono: string | null;
  prevision: string | null;
  ayudaTecnica: string;
  estado: string;
}

export interface PaginaDto<T> {
  items: T[];
  pagina: number;
  tamanoPagina: number;
  total: number;
}
