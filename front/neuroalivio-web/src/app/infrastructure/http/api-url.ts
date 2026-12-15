import { environment } from '@env/environment';

export const apiUrl = (ruta: string): string => `${environment.apiUrl}${ruta}`;
