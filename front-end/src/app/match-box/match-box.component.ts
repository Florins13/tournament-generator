import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { GenericMatch } from '../models/GenericMatch';

@Component({
  selector: 'app-match-box',
  imports: [FormsModule],
  templateUrl: './match-box.component.html',
  styleUrl: './match-box.component.sass',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MatchBoxComponent {
  game = input.required<GenericMatch>();

  checkIsMatchComplete(match: GenericMatch): void {
    match.complete = match.resultOne != null && match.resultTwo != null;
  }
}
