import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

const circle = (cx: number, cy: number, r: number): string =>
  `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;

/** Minimal stroke icon set (24×24) drawn to match the mockups. */
const ICONS = {
  home: ['M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z'],
  database: [
    'M4 5c0 1.7 3.6 3 8 3s8-1.3 8-3-3.6-3-8-3-8 1.3-8 3z',
    'M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5',
    'M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
  ],
  users: [
    circle(9, 8, 4),
    'M2 21v-1a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v1',
    'M16 4.1a4 4 0 0 1 0 7.8',
    'M22 21v-1a6 6 0 0 0-4-5.6',
  ],
  file: [
    'M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z',
    'M14 3v6h6',
    'M8 17c1.5-1 2-3 3-3s1 2 2 2 1.5-1 3-1',
  ],
  building: [
    'M4 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17',
    'M16 9h3a1 1 0 0 1 1 1v11',
    'M2 21h20',
    'M8 7h4M8 11h4M8 15h4',
  ],
  target: [circle(12, 12, 9), circle(12, 12, 5), 'M12 12l7-7', 'M17 3v4h4'],
  key: [circle(7.5, 15.5, 4.5), 'M10.7 12.3 20 3', 'M16 7l3 3', 'M13.5 9.5l2 2'],
  'chevron-left': ['M15 18l-6-6 6-6'],
  'chevron-right': ['M9 18l6-6-6-6'],
  'chevron-down': ['M6 9l6 6 6-6'],
  'chevron-up': ['M18 15l-6-6-6 6'],
  'arrow-left': ['M19 12H5', 'M11 18l-6-6 6-6'],
  'arrow-right': ['M5 12h14', 'M13 6l6 6-6 6'],
  more: [circle(12, 12, 9.5), 'M12 7.5v.01M12 12v.01M12 16.5v.01'],
  search: [circle(11, 11, 7), 'M21 21l-4.3-4.3'],
  alert: [circle(12, 12, 9), 'M12 7.5v5', 'M12 16.2v.01'],
  info: [circle(12, 12, 9), 'M12 16v-5', 'M12 7.8v.01'],
  check: ['M5 12.5l4.5 4.5L19 7.5'],
  'check-circle': [circle(12, 12, 9), 'M8.5 12.5l2.5 2.5 4.5-5'],
  paperclip: [
    'M21 11.5l-8.6 8.6a5 5 0 0 1-7.1-7.1l8.6-8.6a3.3 3.3 0 0 1 4.7 4.7l-8.6 8.6a1.7 1.7 0 0 1-2.4-2.4l8-8',
  ],
  rocket: [
    'M4.5 16.5c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.7-.8.7-2.1-.1-2.9a2.2 2.2 0 0 0-2.9-.1z',
    'M12 15l-3-3a22 22 0 0 1 2-3.9A12.9 12.9 0 0 1 22 2c0 2.7-.8 7.5-6 11a22.4 22.4 0 0 1-4 2z',
    'M9 12H4s.6-3 2-4c1.6-1.1 5 0 5 0',
    'M12 15v5s3-.6 4-2c1.1-1.6 0-5 0-5',
  ],
  'arrow-up-circle': [circle(12, 12, 9), 'M16 12l-4-4-4 4', 'M12 16V8'],
  'arrow-down-circle': [circle(12, 12, 9), 'M8 12l4 4 4-4', 'M12 8v8'],
  ship: [
    'M2 21c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1s1.2 1 2.5 1c2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1',
    'M19.4 17.5 21 12l-9-3.5L3 12l1.6 5.5',
    'M6 10.5V6a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v4.5',
    'M12 5V2',
  ],
  shield: ['M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z', 'M9 12l2 2 4-4'],
  'shield-user': [
    'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
    circle(12, 10, 2.5),
    'M8.5 16.5a4 4 0 0 1 7 0',
  ],
  property: [
    'M3 21h18',
    'M5 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16',
    'M15 9h3a2 2 0 0 1 2 2v10',
    'M9 7h2M9 11h2M9 15h2',
  ],
  umbrella: ['M22 12a10 10 0 0 0-20 0z', 'M12 12v7a2 2 0 0 0 4 0', 'M12 2v1'],
  plus: ['M12 5v14', 'M5 12h14'],
  close: ['M18 6 6 18', 'M6 6l12 12'],
  edit: ['M12 20h9', 'M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z'],
  trash: ['M3 6h18', 'M8 6V4h8v2', 'M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6'],
  open: ['M15 3h6v6', 'M10 14 21 3', 'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6'],
  briefcase: ['M3 8h18v12H3z', 'M8 8V5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v3', 'M3 13h18'],
} satisfies Record<string, string[]>;

export type IconName = keyof typeof ICONS;

@Component({
  selector: 'app-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'app-icon', 'aria-hidden': 'true' },
  styles: `
    :host {
      display: inline-flex;
      flex-shrink: 0;
      line-height: 0;
    }
  `,
  template: `
    <svg
      viewBox="0 0 24 24"
      [attr.width]="size()"
      [attr.height]="size()"
      fill="none"
      stroke="currentColor"
      [attr.stroke-width]="strokeWidth()"
      stroke-linecap="round"
      stroke-linejoin="round"
      focusable="false"
    >
      @for (d of paths(); track $index) {
        <path [attr.d]="d" />
      }
    </svg>
  `,
})
export class Icon {
  readonly name = input.required<IconName>();
  readonly size = input(20);
  readonly strokeWidth = input(1.6);

  protected readonly paths = computed(() => ICONS[this.name()]);
}
