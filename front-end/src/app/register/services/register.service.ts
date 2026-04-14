import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class RegisterService {
  private http = inject(HttpClient);

  registerUser(params: { username: string; password: string; email: string }): Observable<unknown> {
    return this.http.post(environment.apiUrl + '/registration', params);
  }
}
