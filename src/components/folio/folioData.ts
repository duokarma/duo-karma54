import {
  FOLIO_PROJECTS,
  type FolioProject,
} from '@/components/landing/magazine/folio-projects';

export { FOLIO_PROJECTS, type FolioProject };

const pad = (n: number) => String(n).padStart(2, '0');

export const folioLabels = (projects: FolioProject[]) => [
  'Cover',
  ...projects.map((p, i) => `${pad(2 * i + 1)}–${pad(2 * i + 2)} · ${p.name}`),
  'Epilogue',
];
