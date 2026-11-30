import classNames from 'classnames';

import { SeparatorPositions, type SeparatorPosition, type SeparatorProps } from './types';

const LINE_CLASSNAME = 'h-px bg-slate-200 dark:bg-slate-700';

// The line before and after the label. A fixed short line on one side pushes
// the label to that edge; two growing lines keep it centered.
const lineWidthClasses: Record<SeparatorPosition, [before: string, after: string]> = {
  left: ['w-4 shrink-0', 'flex-1'],
  center: ['flex-1', 'flex-1'],
  right: ['flex-1', 'w-4 shrink-0'],
};

/**
 * Horizontal divider line with an optional label sitting on it.
 *
 * Without a label it renders a single full-width line. With a label, the
 * text is placed on the line at the left, center (default), or right.
 */
export function Separator({
  label,
  position = SeparatorPositions.center,
  className,
}: SeparatorProps) {
  if (!label) {
    return (
      <div
        role="separator"
        aria-orientation="horizontal"
        className={classNames('w-full', LINE_CLASSNAME, className)}
      />
    );
  }

  const [beforeWidth, afterWidth] = lineWidthClasses[position];

  return (
    <div
      role="separator"
      aria-orientation="horizontal"
      aria-label={label}
      className={classNames('flex w-full items-center gap-2', className)}
    >
      <span
        aria-hidden="true"
        data-testid="separator-line-before"
        className={classNames(LINE_CLASSNAME, beforeWidth)}
      />
      <span className="shrink-0 whitespace-nowrap text-xs font-medium text-slate-500 dark:text-slate-400">
        {label}
      </span>
      <span
        aria-hidden="true"
        data-testid="separator-line-after"
        className={classNames(LINE_CLASSNAME, afterWidth)}
      />
    </div>
  );
}
