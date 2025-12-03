import { Injectable} from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import {  firstValueFrom,} from 'rxjs';
import { Fraude } from './entities/Fraude';


@Injectable({
  providedIn: 'root'
})
export class FraudeDetailsService {

  private apiUrl = 'http://localhost:10379';

  constructor(private http: HttpClient) {}



  getDailyEntriesInRange(from: Date, to: Date): Promise<Fraude[]> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': 'http://localhost:4200'
    });

    return firstValueFrom(
      this.http.post<Fraude[]>(`${this.apiUrl}/api/Fraude/GetFraudes`, 
      {
        from: from,
        to: to
      }, 
      { headers: headers })
    );
  }


}