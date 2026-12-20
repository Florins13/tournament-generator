import { ChangeDetectionStrategy, Component, computed, effect, inject, linkedSignal, signal, untracked } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { AsyncPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { form, FormField, required } from '@angular/forms/signals';
import { BehaviorSubject, switchMap } from 'rxjs';
import { LegumesService } from './legumes.service';
import { LegumesModel, LegumesType } from './legumes.model';

@Component({
  selector: 'app-legumes',
  imports: [AsyncPipe, FormsModule, FormField],
  templateUrl: './legumes.html',
  styleUrl: './legumes.sass',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Legumes {
  private legumeService = inject(LegumesService);

  protected readonly legumeTypes = Object.values(LegumesType);

  // ═══════════════════════════════════════════════════
  // OBSERVABLE APPROACH
  // Uses: BehaviorSubject, switchMap, AsyncPipe, ngModel
  // ═══════════════════════════════════════════════════
  private obsRefresh$ = new BehaviorSubject<void>(undefined);
  protected legumes$ = this.obsRefresh$.pipe(
    switchMap(() => this.legumeService.getLegumes()),
  );

  protected obsPriceMap: Record<number, number> = {};
  protected obsNewLegume = this.emptyLegume();

  updatePriceObs(id: number): void {
    const price = this.obsPriceMap[id];
    if (price == null) return;
    this.legumeService.patchLegume(id, { price }).subscribe(() => this.obsRefresh$.next());
  }

  createLegumeObs(): void {
    this.legumeService.createLegume(this.obsNewLegume).subscribe(() => {
      this.obsNewLegume = this.emptyLegume();
      this.obsRefresh$.next();
    });
  }

  // ═══════════════════════════════════════════════════
  // SIGNAL APPROACH
  // httpResource → linkedSignal → form() (Signal Forms)
  // + computed() for derived state
  // + effect() for reactive side-effects
  // ═══════════════════════════════════════════════════

  // httpResource: declarative GET — auto-fetches, exposes .value()/.isLoading()/.error()
  protected legumesResource = httpResource<LegumesModel[]>(() => this.legumeService.baseUrl, {
    defaultValue: [],
  });

  // linkedSignal: writable bridge from read-only httpResource → form()-compatible signal
  // Auto-resets when httpResource re-fetches new data
  protected legumesModel = linkedSignal(() => this.legumesResource.value());
  protected legumesForm = form(this.legumesModel);

  // Signal Forms: creation form with validation schema
  protected newLegumeModel = signal({
    name: '',
    description: '',
    price: 0,
    legumeType: LegumesType.PEANUTS as LegumesType,
  });
  protected newLegumeForm = form(this.newLegumeModel, (field) => {
    required(field.name, { message: 'Name is required' });
    required(field.description, { message: 'Description is required' });
  });

  // ─── COMPUTED: derived read-only values that auto-update when sources change ───
  protected totalLegumes = computed(() => this.legumesModel().length);

  protected averagePrice = computed(() => {
    const legumes = this.legumesModel();
    if (legumes.length === 0) return 0;
    return legumes.reduce((sum, l) => sum + l.price, 0) / legumes.length;
  });

  protected totalValue = computed(() =>
    this.legumesModel().reduce((sum, l) => sum + l.price, 0),
  );

  protected mostExpensive = computed(() => {
    const legumes = this.legumesModel();
    if (legumes.length === 0) return null;
    return legumes.reduce((max, l) => (l.price > max.price ? l : max), legumes[0]);
  });

  // ─── EFFECT: fires automatically whenever ANY tracked signal inside it changes ───
  // Uses untracked() for the write so effectLog itself is NOT a dependency (avoids loop)
  protected effectLog = signal<string[]>([]);

  constructor() {
    effect(() => {
      const count = this.totalLegumes();
      const avg = this.averagePrice();
      const most = this.mostExpensive();
      const entry = `[${new Date().toLocaleTimeString()}] ${count} legumes | Avg: €${avg.toFixed(2)} | Top: ${most?.name ?? 'N/A'} (€${most?.price ?? 0})`;
      untracked(() => this.effectLog.update(prev => [...prev.slice(-4), entry]));
    });
  }

  // After mutations, reload httpResource → linkedSignal auto-resets → form auto-syncs
  updatePriceSignal(index: number): void {
    const legume = this.legumesModel()[index];
    if (!legume.id) return;
    this.legumeService
      .patchLegume(legume.id, { price: legume.price })
      .subscribe(() => this.legumesResource.reload());
  }

  createLegumeSignal(): void {
    if (this.newLegumeForm().invalid()) return;
    this.legumeService.createLegume(this.newLegumeModel()).subscribe(() => {
      this.newLegumeModel.set({
        name: '',
        description: '',
        price: 0,
        legumeType: LegumesType.PEANUTS,
      });
      this.legumesResource.reload();
    });
  }

  private emptyLegume(): Omit<LegumesModel, 'id'> {
    return { name: '', description: '', price: 0, legumeType: LegumesType.PEANUTS };
  }
}

