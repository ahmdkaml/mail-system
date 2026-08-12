import { inject, Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { HttpClient } from '@angular/common/http';

export interface UserRegistration {
  name: string;
  email: string;
  password: string;
  address: string;
}
export interface LoggingIn {
  email: string;
  password: string;
}


@Injectable({
  providedIn: 'root',
})
export class ApiService {
  http = inject(HttpClient); // now we have access to http get/post/...
  private baseUrl = 'http://localhost:8080'; // backend URL



  registerUser(data: UserRegistration): Observable<any> {
    return this.http.post(`${this.baseUrl}/register`, data);
  }

  loginUser(data: LoggingIn): Observable<any> {
    return this.http.post(`${this.baseUrl}/login`, data);
  }

  // Add more methods for other endpoints
}
