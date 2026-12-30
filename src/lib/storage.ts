import { PlayerProgress } from '../types/game';

const STORAGE_KEY = 'mongkol_riang_jai_progress_v1';

export const DEFAULT_PROGRESS: PlayerProgress = {
  unlockedLevel: 1,
  starsByLevel: {},
  bestScoreByLevel: {},
  boosters: {
    bell_chime: 3,
    kanok_fan: 2,
    dawn_beam: 2,
  },
  activeThemeId: 'theme_cream_classic',
  activeFrameId: 'frame_basic',
  soundEnabled: true,
  musicEnabled: false,
  totalMatches: 0,
  totalPatterns: 1,
};

export function loadProgress(): PlayerProgress {
  if (typeof window === 'undefined') return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      boosters: {
        ...DEFAULT_PROGRESS.boosters,
        ...(parsed.boosters || {}),
      },
      starsByLevel: parsed.starsByLevel || {},
      bestScoreByLevel: parsed.bestScoreByLevel || {},
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: PlayerProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors gracefully
  }
}
