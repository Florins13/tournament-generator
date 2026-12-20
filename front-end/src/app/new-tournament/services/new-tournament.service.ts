import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { CreateGenericTournament } from '../../models/create-generic-tournament';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { NewTournament } from '../../models/NewTournament';

@Injectable({
  providedIn: 'root',
})
export class NewTournamentService {
  private http = inject(HttpClient);

  createTournament(cgt: CreateGenericTournament): Observable<NewTournament> {
    return this.http.post<NewTournament>(environment.apiUrl + '/genericTournament/createSinglePlayers', cgt);
  }
}
