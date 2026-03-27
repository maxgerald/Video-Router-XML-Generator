/**
 * Bundled sample data for onboarding (PRD E2 / tasks T2.01–T2.03).
 * Each example matches a preset Videohub size; routes use 1-based port notation in Signal/Route.
 */

export type BundledExampleId = '8x8' | '12x12' | '40x40' | 'blank';

export interface BundledExample {
  id: BundledExampleId;
  title: string;
  shortLabel: string;
  modelKey: string;
  inputLabels: string[];
  outputLabels: string[];
  signalRoutes: string[];
}

const STUDIO_8 = [
  { in: 'Cam 1', out: 'PGM', sig: '1 → 1' },
  { in: 'Cam 2', out: 'PVW', sig: '2 → 2' },
  { in: 'Graphics', out: 'Multiview', sig: '3 → 3' },
  { in: 'Replay', out: 'ISO A', sig: '4 → 4' },
  { in: 'Guest', out: 'ISO B', sig: '5 → 5' },
  { in: 'Return', out: 'Clean', sig: '6 → 6' },
  { in: 'Stage L', out: 'Record A', sig: '7 → 7' },
  { in: 'Stage R', out: 'Record B', sig: '8 → 8' },
];

const STUDIO_12 = [
  { in: 'Cam 1', out: 'PGM', sig: '1 → 1' },
  { in: 'Cam 2', out: 'PVW', sig: '2 → 2' },
  { in: 'Cam 3', out: 'Multiview 1', sig: '3 → 3' },
  { in: 'Handheld', out: 'Multiview 2', sig: '4 → 4' },
  { in: 'Graphics 1', out: 'Key', sig: '5 → 5' },
  { in: 'Graphics 2', out: 'Fill', sig: '6 → 6' },
  { in: 'Replay A', out: 'ISO 1', sig: '7 → 7' },
  { in: 'Replay B', out: 'ISO 2', sig: '8 → 8' },
  { in: 'Comms', out: 'IFB', sig: '9 → 9' },
  { in: 'Return', out: 'Clean', sig: '10 → 10' },
  { in: 'Robo', out: 'Utility 1', sig: '11 → 11' },
  { in: 'Slomo', out: 'Utility 2', sig: '12 → 12' },
];

function rows40(): { in: string; out: string; sig: string }[] {
  return Array.from({ length: 40 }, (_, i) => {
    const n = i + 1;
    return {
      in: `Input ${String(n).padStart(2, '0')}`,
      out: `Output ${String(n).padStart(2, '0')}`,
      sig: `${n} → ${n}`,
    };
  });
}

const R40 = rows40();

export const BUNDLED_EXAMPLES: BundledExample[] = [
  {
    id: '8x8',
    title: 'Example: small studio (8×8)',
    shortLabel: '8×8 example',
    modelKey: 'videohub-8x8',
    inputLabels: STUDIO_8.map((r) => r.in),
    outputLabels: STUDIO_8.map((r) => r.out),
    signalRoutes: STUDIO_8.map((r) => r.sig),
  },
  {
    id: '12x12',
    title: 'Example: mid-size router (12×12)',
    shortLabel: '12×12 example',
    modelKey: 'videohub-12x12',
    inputLabels: STUDIO_12.map((r) => r.in),
    outputLabels: STUDIO_12.map((r) => r.out),
    signalRoutes: STUDIO_12.map((r) => r.sig),
  },
  {
    id: '40x40',
    title: 'Example: large matrix (40×40)',
    shortLabel: '40×40 example',
    modelKey: 'videohub-40x40',
    inputLabels: R40.map((r) => r.in),
    outputLabels: R40.map((r) => r.out),
    signalRoutes: R40.map((r) => r.sig),
  },
  {
    id: 'blank',
    title: 'Blank row (paste your own)',
    shortLabel: 'Blank template',
    modelKey: '',
    inputLabels: [''],
    outputLabels: [''],
    signalRoutes: [''],
  },
];

export function getBundledExample(id: BundledExampleId): BundledExample | undefined {
  return BUNDLED_EXAMPLES.find((e) => e.id === id);
}
