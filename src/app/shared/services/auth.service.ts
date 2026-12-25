import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private baseUrl = 'http://fenw.etsisi.upm.es:10000';

  constructor(private http: HttpClient) {}

  checkUsername(username: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/users/${username}`);
  }

  registerUser(username: string, email: string, password: string): Observable<any> {
    const body = new HttpParams()
      .set('username', username)
      .set('email', email)
      .set('password', password);

    return this.http.post(`${this.baseUrl}/users`, body.toString(), {
      headers: new HttpHeaders().set('Content-Type', 'application/x-www-form-urlencoded')
    });
  }

  login(username: string, password: string): Observable<any> {
    const params = new HttpParams()
      .set('username', username)
      .set('password', password);

    return this.http.get(`${this.baseUrl}/users/login`, {
      params,
      observe: 'response'  
    });
  }

  saveToken(token: string) {
    localStorage.setItem('token', token);
  }

  getToken() {
    return localStorage.getItem('token');
  }

  logout() {
    localStorage.removeItem('token');
  }
}
