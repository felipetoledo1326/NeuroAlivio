import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { CalendarioPort } from '@domain/index';
import { apiUrl } from './api-url';

@Injectable()
export class CalendarioHttpAdapter extends CalendarioPort {
  private readonly http = inject(HttpClient);

  async urlSuscripcion(): Promise<string> {
    const r = await firstValueFrom(this.http.get<{ url: string }>(apiUrl('/agenda/ical-token')));
    return r.url;
  }
}
