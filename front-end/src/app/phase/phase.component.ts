import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { GenericMatch } from '../models/GenericMatch';
import { MatchBoxComponent } from '../match-box/match-box.component';

@Component({
  selector: 'app-phase',
  imports: [MatchBoxComponent],
  templateUrl: './phase.component.html',
  styleUrl: './phase.component.sass',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PhaseComponent {
  phase = input<GenericMatch[]>();
}
