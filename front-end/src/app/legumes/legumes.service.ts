import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { LegumesModel } from './legumes.model';

@Injectable({
  providedIn: 'root',
})
export class LegumesService {
  private readonly http = inject(HttpClient);
  readonly baseUrl = 'http://localhost:8080/legumes';

  getLegumes(): Observable<LegumesModel[]> {
    return this.http.get<LegumesModel[]>(this.baseUrl);
  }

  createLegume(legume: Omit<LegumesModel, 'id'>): Observable<LegumesModel> {
    return this.http.post<LegumesModel>(this.baseUrl, legume);
  }

  patchLegume(id: number, legume: Partial<LegumesModel>): Observable<LegumesModel> {
    return this.http.patch<LegumesModel>(`${this.baseUrl}/${id}`, legume);
  }
}
