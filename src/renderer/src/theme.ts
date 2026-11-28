// Theme choice: System follows macOS; Light/Dark pin it via <html data-theme>. Tokens live in styles.css.
export type ThemeChoice = 'system' | 'light' | 'dark';

const KEY = 'gq.theme';
const LIGHT = '(prefers-color-scheme: light)';

export function loadTheme(): ThemeChoice {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'light' || v === 'dark' ? v : 'system';
  } catch {
    return 'system';
  }
}

/** Applies and remembers the choice. */
export function setTheme(choice: ThemeChoice): void {
  if (choice === 'system') delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = choice;
  try {
    localStorage.setItem(KEY, choice);
  } catch {
    // ponytail: unavailable storage just means the choice lasts this session
  }
}

/** The theme actually showing: the pinned one, else the system's. */
export function effectiveTheme(): 'light' | 'dark' {
  const pinned = document.documentElement.dataset.theme;
  if (pinned === 'light' || pinned === 'dark') return pinned;
  return matchMedia(LIGHT).matches ? 'light' : 'dark';
}

/** Calls `cb` with the effective theme whenever the choice or the system appearance changes; returns a cleanup. */
export function onThemeChange(cb: (theme: 'light' | 'dark') => void): () => void {
  const fire = () => cb(effectiveTheme());
  const mq = matchMedia(LIGHT);
  mq.addEventListener('change', fire);
  const mo = new MutationObserver(fire);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  return () => {
    mq.removeEventListener('change', fire);
    mo.disconnect();
  };
}
