import { ChangeDetectionStrategy, Component, inject, signal, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { CreateGenericTournament } from '../models/create-generic-tournament';
import { NewTournament } from '../models/NewTournament';
import { NewTournamentService } from './services/new-tournament.service';
import { MatchBoxComponent } from '../match-box/match-box.component';

@Component({
  selector: 'app-new-tournament',
  imports: [FormsModule, MatchBoxComponent],
  templateUrl: './new-tournament.component.html',
  styleUrl: './new-tournament.component.sass',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NewTournamentComponent implements OnDestroy {
  private newTournamentService = inject(NewTournamentService);

  cgt: CreateGenericTournament = {
    gameType: 'POOL',
    listOfPlayers: ['Nuno', 'Andre', 'Florin', 'Francisco', 'Tiago', 'Ze', 'Luis', 'Daniel'],
  };
  player = '';
  newTournament = signal<NewTournament | undefined>(undefined);
  private tournamentSubscription: Subscription | undefined;

  addPlayer(): void {
    this.cgt.listOfPlayers = [...this.cgt.listOfPlayers, this.player];
    this.player = '';
  }

  createTournament(): void {
    this.tournamentSubscription = this.newTournamentService.createTournament(this.cgt).subscribe((data) => {
      this.newTournament.set(data);
    });
  }

  ngOnDestroy(): void {
    this.tournamentSubscription?.unsubscribe();
  }
}
