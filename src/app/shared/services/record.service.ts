import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class RecordsService {

  private baseUrl = 'http://fenw.etsisi.upm.es:10000';

  constructor(private http: HttpClient) {}

  getGlobalRecords(): Observable<any> {
    return this.http.get(`${this.baseUrl}/records`);
  }

  getUserRecords(username: string, token: string): Observable<any> {
    const headers = new HttpHeaders()
      .set('Authorization', token);

    return this.http.get(`${this.baseUrl}/records/${username}`, { headers });
  }
}
