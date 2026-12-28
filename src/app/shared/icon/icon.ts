import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/**
 * A dizájnban használt ikonok (24×24, vonalas, kivéve a `filled` jelölésűeket).
 * Alakzat-jelölés: path adat ("M…"), kör ("c:cx,cy,r"), téglalap ("r:x,y,w,h,rx").
 */
const ICONS = {
  phone: {
    shapes: [
      'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z',
    ],
  },
  whatsapp: {
    shapes: [
      'M7.9 20A9 9 0 1 0 4 16.1L2 22Z',
      'M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1',
    ],
  },
  mail: { shapes: ['r:2,4,20,16,2', 'm22 7-10 6L2 7'] },
  rocket: {
    shapes: [
      'M4.5 16.5c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.7-.8.7-2.1-.1-2.9a2.2 2.2 0 0 0-2.9-.1Z',
      'm12 15-3-3a22 22 0 0 1 2-3.9A12.9 12.9 0 0 1 22 2c0 2.7-.8 7.5-6 11a22.4 22.4 0 0 1-4 2Z',
      'M9 12H4s.6-3 2-4c1.6-1.1 5 0 5 0',
      'M12 15v5s3-.6 4-2c1.1-1.6 0-5 0-5',
    ],
  },
  menu: { shapes: ['M4 7h16M4 12h16M4 17h16'] },
  close: { shapes: ['M6 6l12 12M18 6 6 18'] },
  'chevron-down': { shapes: ['m6 9 6 6 6-6'] },
  home: { shapes: ['M3 10.5 12 3l9 7.5V21H3Z', 'M9 21v-6h6v6'] },
  car: { shapes: ['M5 17h14v-5l-2-5H7l-2 5Z', 'c:7.5,17.5,1.5', 'c:16.5,17.5,1.5', 'M5 12h14'] },
  heart: {
    shapes: ['M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 12 5a5.5 5.5 0 0 0-10 3.5c0 2.3 1.5 4 3 5.5l7 7Z'],
  },
  clock: { shapes: ['c:12,12,9', 'M12 7v5l3 2'] },
  'clock-small': { shapes: ['c:12,12,10', 'M12 6v6l4 2'] },
  briefcase: { shapes: ['r:3,7,18,13,2', 'M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18'] },
  building: { shapes: ['r:5,3,14,18,1', 'M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2'] },
  check: { shapes: ['M20 6 9 17l-5-5'] },
  calendar: { shapes: ['r:3,4,18,18,2', 'M16 2v4M8 2v4M3 10h18'] },
  trophy: {
    shapes: ['M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0Z', 'M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3'],
  },
  graduation: { shapes: ['M22 10 12 5 2 10l10 5 10-5Z', 'M6 12v5c3 2 9 2 12 0v-5'] },
  linkedin: { shapes: ['r:2,2,20,20,4', 'M8 11v5M8 8v.01M12 16v-5M16 16v-3a2 2 0 0 0-4 0'] },
  pin: { shapes: ['M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z', 'c:12,10,3'] },
  'arrow-right': { shapes: ['M5 12h14M13 6l6 6-6 6'] },
  'arrow-up-right': { shapes: ['M7 17 17 7M8 7h9v9'] },
  'arrow-up': { shapes: ['M12 19V5M6 11l6-6 6 6'] },
  quote: {
    filled: true,
    shapes: [
      'M10 7H6a3 3 0 0 0-3 3v4h5v-4H5.5A1.5 1.5 0 0 1 7 8.5h3Zm10 0h-4a3 3 0 0 0-3 3v4h5v-4h-2.5A1.5 1.5 0 0 1 17 8.5h3Z',
    ],
  },
  star: { filled: true, shapes: ['m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1Z'] },
} satisfies Record<string, { shapes: string[]; filled?: boolean }>;

export type IconName = keyof typeof ICONS;

type Shape =
  | { kind: 'path'; d: string }
  | { kind: 'circle'; cx: number; cy: number; r: number }
  | { kind: 'rect'; x: number; y: number; w: number; h: number; rx: number };

function parseShape(s: string): Shape {
  if (s.startsWith('c:')) {
    const [cx, cy, r] = s.slice(2).split(',').map(Number);
    return { kind: 'circle', cx, cy, r };
  }
  if (s.startsWith('r:')) {
    const [x, y, w, h, rx] = s.slice(2).split(',').map(Number);
    return { kind: 'rect', x, y, w, h, rx };
  }
  return { kind: 'path', d: s };
}

/** Díszítő ikon (aria-hidden). Színe a `color` CSS-tulajdonságból jön. */
@Component({
  selector: 'app-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg
      [attr.width]="size()"
      [attr.height]="size()"
      viewBox="0 0 24 24"
      [attr.fill]="filled() ? 'currentColor' : 'none'"
      [attr.stroke]="filled() ? null : 'currentColor'"
      [attr.stroke-width]="filled() ? null : strokeWidth()"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      @for (s of shapes(); track $index) {
        @switch (s.kind) {
          @case ('path') {
            <svg:path [attr.d]="s.d" />
          }
          @case ('circle') {
            <svg:circle [attr.cx]="s.cx" [attr.cy]="s.cy" [attr.r]="s.r" />
          }
          @case ('rect') {
            <svg:rect [attr.x]="s.x" [attr.y]="s.y" [attr.width]="s.w" [attr.height]="s.h" [attr.rx]="s.rx" />
          }
        }
      }
    </svg>
  `,
  styles: `
    :host {
      display: inline-flex;
      flex: 0 0 auto;
    }
  `,
})
export class Icon {
  readonly name = input.required<IconName>();
  readonly size = input(20);
  readonly strokeWidth = input(2);

  protected readonly filled = computed(() => 'filled' in ICONS[this.name()]);
  protected readonly shapes = computed(() => ICONS[this.name()].shapes.map(parseShape));
}
