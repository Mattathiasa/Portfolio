import type { ReactNode } from 'react';

// Clicking a project (its cover or title) opens the project's live site and
// nothing else: no GitHub fallback and no '#' that reopens the portfolio in a
// new tab. Projects without a live URL render as plain, non-clickable content.
export function LiveLink({
  href,
  className,
  label,
  inline,
  children,
}: {
  href?: string;
  className?: string;
  label?: string;
  inline?: boolean;  // fall back to a <span> (e.g. inside a heading) instead of a <div>
  children: ReactNode;
}) {
  if (!href) {
    const Fallback = inline ? 'span' : 'div';
    return <Fallback className={className}>{children}</Fallback>;
  }
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className} aria-label={label}>
      {children}
    </a>
  );
}
