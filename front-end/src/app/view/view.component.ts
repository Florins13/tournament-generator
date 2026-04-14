import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { StoreService } from '../store/store.service';
import { Observable } from 'rxjs';
import { Tournament } from '../models/Tournament';
import { PhaseComponent } from '../phase/phase.component';

@Component({
  selector: 'app-view',
  imports: [AsyncPipe, RouterLink, PhaseComponent],
  templateUrl: './view.component.html',
  styleUrl: './view.component.sass',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ViewComponent {
  private store = inject(StoreService);

  tournaments$: Observable<Tournament[]> = this.store.tournaments$;
  step = signal(-1);

  setStep(index: number): void {
    this.step.set(this.step() === index ? -1 : index);
  }

  nextStep(): void {
    this.step.update((s) => s + 1);
  }

  prevStep(): void {
    this.step.update((s) => s - 1);
  }

  onUpdateTournament(tnm: Tournament): void {
    console.log('Update tournament', tnm.id);
  }
}
