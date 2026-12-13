import { useTheme } from '../../hooks/useTheme.js';
import css from './ThemeToggle.module.css';

function SunIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="4" fill="currentColor" />
      <g stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </g>
    </svg>
  );
}

function MoonIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path fill="currentColor" d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
    </svg>
  );
}

// The theme state lives here, not in App, so a toggle does not re-render the search or the grid.
export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button type="button" role="switch" aria-checked={isDark} className={css.toggle} onClick={toggleTheme}>
      <span className={css.label}>Dark theme</span>
      <span className={css.track} aria-hidden="true">
        <span className={css.thumb} />
        <SunIcon className={`${css.icon} ${isDark ? '' : css.iconActive}`} />
        <MoonIcon className={`${css.icon} ${isDark ? css.iconActive : ''}`} />
      </span>
    </button>
  );
}
