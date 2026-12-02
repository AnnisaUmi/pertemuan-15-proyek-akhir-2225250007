/** State aplikasi bersama: pengaturan profil dan navigasi layar. */
import { DEFAULT_SETTINGS, loadProfile, saveSettings, type Settings } from '../data/db';

export type Screen =
  | { name: 'home' }
  | { name: 'lesson'; lessonId: string; segment?: number }
  | { name: 'lab' }
  | { name: 'saya' };

export const app = $state({
  ready: false,
  settings: { ...DEFAULT_SETTINGS } as Settings,
  screen: { name: 'home' } as Screen,
  webgl: true,
});

export async function initApp(): Promise<void> {
  const p = await loadProfile();
  app.settings = p.settings;
  app.webgl = detectWebGL();
  if (!app.webgl) app.settings.lightMode = true; // pengecualian FR-20: 3D tidak mungkin tampil
  applyTheme();
  app.ready = true;
}

export function updateSettings(patch: Partial<Settings>): void {
  Object.assign(app.settings, patch);
  applyTheme();
  void saveSettings(app.settings);
}

export function go(screen: Screen): void {
  app.screen = screen;
  window.scrollTo({ top: 0 });
}

let media: MediaQueryList | null = null;
export function applyTheme(): void {
  media ??= window.matchMedia('(prefers-color-scheme: dark)');
  const dark = app.settings.theme === 'dark' || (app.settings.theme === 'system' && media.matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.documentElement.dataset.motion = app.settings.motion ? 'on' : 'off';
}
if (typeof window !== 'undefined') {
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
}

function detectWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}
