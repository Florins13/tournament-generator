import { Injectable, inject } from '@angular/core';
import { ViewService } from '../view/services/view.service';
import { Observable } from 'rxjs';
import { Tournament } from '../models/Tournament';

@Injectable({
  providedIn: 'root',
})
export class StoreService {
  private viewService = inject(ViewService);

  tournaments$: Observable<Tournament[]> = this.viewService.getTournaments();
}
