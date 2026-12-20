import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, input, model, signal } from '@angular/core';
import { INTEREST_GROUPS, INTERESTS, findInterest } from '../../core/interests';
import { Icon } from '../icon/icon';

/**
 * „Milyen terület érdekli?” – egyedi legördülő a fejléc „Szolgáltatások” paneljének stílusában
 * (fehér, lekerekített, árnyékos panel, nagybetűs kék oszlopcímek).
 *
 * Akadálymentesség: WAI-ARIA „select-only combobox” minta. A fókusz a gombon marad,
 * a kiemelt opciót `aria-activedescendant` jelzi. Billentyűk: ↑/↓, Home/End, Enter/Szóköz (választ),
 * Esc (bezár), Tab (bezár), betű (ugrás az azzal kezdődő opcióra).
 */
@Component({
  selector: 'app-interest-picker',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'picker',
    '(document:click)': 'onDocumentClick($event)',
  },
  template: `
    <button
      type="button"
      class="picker__toggle"
      role="combobox"
      [id]="inputId()"
      [attr.aria-labelledby]="labelId() + ' ' + inputId()"
      aria-haspopup="listbox"
      [attr.aria-controls]="listId"
      [attr.aria-expanded]="open()"
      [attr.aria-activedescendant]="open() && active() !== null ? optionId(active()!) : null"
      [class.picker__toggle--empty]="!selected()"
      (click)="toggle()"
      (keydown)="onKeydown($event)"
    >
      <span class="picker__value">{{ selected()?.label ?? placeholder }}</span>
      <app-icon name="chevron-down" [size]="18" [strokeWidth]="2.2" class="picker__chevron" />
    </button>

    <div [id]="listId" class="picker__panel" role="listbox" [attr.aria-labelledby]="labelId()" [hidden]="!open()">
      @for (g of groups; track g.id) {
        <div class="picker__group" role="group" [attr.aria-labelledby]="listId + '-' + g.id" [attr.data-group]="g.id">
          <p class="picker__heading" [id]="listId + '-' + g.id" role="presentation">{{ g.label }}</p>
          @for (opt of g.options; track opt.id) {
            <div
              class="picker__option"
              role="option"
              [id]="optionId(opt.index)"
              [attr.aria-selected]="value() === opt.id"
              [class.picker__option--active]="active() === opt.index"
              [class.picker__option--selected]="value() === opt.id"
              (mousedown)="$event.preventDefault()"
              (click)="choose(opt.index)"
              (mousemove)="active.set(opt.index)"
            >
              {{ opt.label }}
            </div>
          }
        </div>
      }
    </div>
  `,
  styleUrl: './interest-picker.scss',
})
export class InterestPicker {
  /** A választott terület azonosítója (`null` = nincs választva). */
  readonly value = model<string | null>(null);
  /** A gomb id-je (a `<label for>` erre mutat). */
  readonly inputId = input.required<string>();
  /** A látható címke id-je (a combobox és a lista neve). */
  readonly labelId = input.required<string>();

  protected readonly placeholder = 'Válasszon területet (nem kötelező)';
  protected readonly listId = 'terulet-lista';
  protected readonly groups = INTEREST_GROUPS.map((g) => ({
    ...g,
    options: INTERESTS.map((o, index) => ({ ...o, index })).filter((o) => o.group === g.id),
  }));

  protected readonly open = signal(false);
  /** A billentyűzettel/egérrel kiemelt opció indexe (az `INTERESTS` sorrendjében). */
  protected readonly active = signal<number | null>(null);
  protected readonly selected = computed(() => findInterest(this.value()));

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected optionId(index: number): string {
    return `${this.listId}-${INTERESTS[index].id}`;
  }

  protected toggle(): void {
    if (this.open()) this.close();
    else this.openList();
  }

  protected choose(index: number): void {
    this.value.set(INTERESTS[index].id);
    this.close();
    // a fókusz a gombon marad (egérrel választva se vesszen el a billentyűzetes kezelés)
    this.host.nativeElement.querySelector<HTMLButtonElement>('.picker__toggle')?.focus();
  }

  protected onDocumentClick(event: MouseEvent): void {
    if (this.open() && !this.host.nativeElement.contains(event.target as Node)) this.close();
  }

  protected onKeydown(event: KeyboardEvent): void {
    const last = INTERESTS.length - 1;
    const current = this.active() ?? this.selectedIndex();

    if (!this.open()) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' ', 'Home', 'End'].includes(event.key)) {
        event.preventDefault();
        this.openList(event.key === 'End' ? last : event.key === 'Home' ? 0 : undefined);
      } else if (this.isLetter(event)) {
        this.jumpTo(event.key, current);
      }
      return;
    }

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.active.set(current === null ? 0 : Math.min(last, current + 1));
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.active.set(current === null ? last : Math.max(0, current - 1));
        break;
      case 'Home':
        event.preventDefault();
        this.active.set(0);
        break;
      case 'End':
        event.preventDefault();
        this.active.set(last);
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        if (current !== null) this.choose(current);
        else this.close();
        break;
      case 'Escape':
        event.preventDefault();
        this.close();
        break;
      case 'Tab':
        this.close();
        break;
      default:
        if (this.isLetter(event)) this.jumpTo(event.key, current);
    }
  }

  private openList(activeIndex?: number): void {
    this.active.set(activeIndex ?? this.selectedIndex() ?? 0);
    this.open.set(true);
  }

  private close(): void {
    this.open.set(false);
    this.active.set(null);
  }

  private selectedIndex(): number | null {
    const i = INTERESTS.findIndex((o) => o.id === this.value());
    return i === -1 ? null : i;
  }

  private isLetter(event: KeyboardEvent): boolean {
    return event.key.length === 1 && /\p{L}/u.test(event.key) && !event.ctrlKey && !event.metaKey && !event.altKey;
  }

  /** Ugrás a következő, a leütött betűvel kezdődő opcióra (zárt listánál rögtön ki is választja, mint a natív select). */
  private jumpTo(letter: string, from: number | null): void {
    const l = letter.toLocaleLowerCase('hu');
    const n = INTERESTS.length;
    const start = from === null ? 0 : from + 1;
    for (let k = 0; k < n; k++) {
      const i = (start + k) % n;
      if (INTERESTS[i].label.toLocaleLowerCase('hu').startsWith(l)) {
        if (this.open()) this.active.set(i);
        else this.value.set(INTERESTS[i].id);
        return;
      }
    }
  }
}
