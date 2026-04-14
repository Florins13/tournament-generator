import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { Tournament } from '../../models/Tournament';

@Injectable({
  providedIn: 'root',
})
export class ViewService {
  private http = inject(HttpClient);

  getTournaments(): Observable<Tournament[]> {
    return this.http.get<Tournament[]>(environment.apiUrl + '/genericTournament/getAllTournaments');
  }
}
