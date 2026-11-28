// Octicon-style 16px glyphs. Decorative: callers carry the text.

export const CheckCircle = () => (
  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16"><path style={{ fill: 'var(--success)' }} d="M8 16A8 8 0 1 1 8 0a8 8 0 0 1 0 16Zm3.78-9.72a.75.75 0 0 0-1.06-1.06L6.75 9.19 5.28 7.72a.75.75 0 0 0-1.06 1.06l2 2a.75.75 0 0 0 1.06 0Z" /></svg>
);

export const CurrentCircle = () => (
  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16"><circle cx="8" cy="8" r="6.25" fill="none" style={{ stroke: 'var(--accent)' }} strokeWidth="1.5" /><circle cx="8" cy="8" r="2.5" style={{ fill: 'var(--accent)' }} /></svg>
);

export const EmptyCircle = () => (
  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16"><circle cx="8" cy="8" r="6.25" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
);

export const Check = () => (
  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16"><path style={{ fill: 'var(--success)' }} d="M13.78 4.22a.75.75 0 0 1 0 1.06l-7.25 7.25a.75.75 0 0 1-1.06 0L2.22 9.28a.75.75 0 0 1 1.06-1.06L6 10.94l6.72-6.72a.75.75 0 0 1 1.06 0Z" /></svg>
);

export const Cross = () => (
  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16"><path style={{ fill: 'var(--danger)' }} d="M3.72 3.72a.75.75 0 0 1 1.06 0L8 6.94l3.22-3.22a.75.75 0 1 1 1.06 1.06L9.06 8l3.22 3.22a.75.75 0 1 1-1.06 1.06L8 9.06l-3.22 3.22a.75.75 0 0 1-1.06-1.06L6.94 8 3.72 4.78a.75.75 0 0 1 0-1.06Z" /></svg>
);

/** Shared arrowhead marker for diagram lines; place once inside an <svg>. */
export const ArrowMarker = ({ id }: { id: string }) => (
  <defs>
    <marker id={id} orient="auto" markerWidth="5" markerHeight="5" refX="2" refY="2" overflow="visible">
      <path d="M0 0 L4 2 L0 4 Z" style={{ fill: 'var(--fg-muted)' }} />
    </marker>
  </defs>
);

export const Alert = () => (
  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16"><path style={{ fill: 'var(--attention)' }} d="M6.457 1.047c.659-1.234 2.427-1.234 3.086 0l6.082 11.378A1.75 1.75 0 0 1 14.082 15H1.918a1.75 1.75 0 0 1-1.543-2.575Zm1.763.707a.25.25 0 0 0-.44 0L1.698 13.132a.25.25 0 0 0 .22.368h12.164a.25.25 0 0 0 .22-.368Zm.53 3.996v2.5a.75.75 0 0 1-1.5 0v-2.5a.75.75 0 0 1 1.5 0ZM9 11a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z" /></svg>
);

/** Titlebar theme toggle: half-filled circle = follow macOS, sun = light, moon = dark. */
export const ThemeIcon = ({ choice }: { choice: 'system' | 'light' | 'dark' }) => (
  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    {choice === 'system' && <><circle cx="8" cy="8" r="6.25" /><path d="M8 1.75a6.25 6.25 0 0 1 0 12.5Z" fill="currentColor" /></>}
    {choice === 'light' && <><circle cx="8" cy="8" r="3" /><path d="M8 .75v1.5M8 13.75v1.5M.75 8h1.5M13.75 8h1.5M2.87 2.87l1.06 1.06M12.07 12.07l1.06 1.06M2.87 13.13l1.06-1.06M12.07 3.93l1.06-1.06" /></>}
    {choice === 'dark' && <path d="M13.5 9.6A5.75 5.75 0 0 1 6.4 2.5a5.75 5.75 0 1 0 7.1 7.1Z" />}
  </svg>
);
