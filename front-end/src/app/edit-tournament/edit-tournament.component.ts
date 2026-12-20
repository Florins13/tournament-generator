import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AsyncPipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { StoreService } from '../store/store.service';
import { Tournament } from '../models/Tournament';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';
import { PhaseComponent } from '../phase/phase.component';

@Component({
  selector: 'app-edit-tournament',
  imports: [AsyncPipe, PhaseComponent],
  templateUrl: './edit-tournament.component.html',
  styleUrl: './edit-tournament.component.sass',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditTournamentComponent {
  private route = inject(ActivatedRoute);
  private store = inject(StoreService);
  private http = inject(HttpClient);

  private tournamentId = Number(this.route.snapshot.paramMap.get('id'));

  tournament$ = this.store.tournaments$.pipe(
    map((tnms) => tnms.find((t) => t.id === this.tournamentId)),
  );

  onUpdateTournament(tnm: Tournament): void {
    this.tournament$ = this.http.post<Tournament>(
      `${environment.apiUrl}/genericTournament/update`,
      tnm,
    );
  }
}
