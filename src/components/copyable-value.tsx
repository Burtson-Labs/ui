import * as React from 'react';

import { cn, focusRingClasses, touchTargetClasses, touchTargetRowClasses } from '../lib/utils';

import { CopyButton } from './copy-button';
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip';

/** A compact icon button inside a line of text: 28px, with a 44px hit area on touch screens. */
const inlineButtonClasses = cn(
  touchTargetClasses,
  'size-7 shrink-0 pointer-coarse:min-h-7 pointer-coarse:min-w-7 [&_svg:not([class*=size-])]:size-3.5',
);

export interface CopyableValueProps extends Omit<React.ComponentProps<'span'>, 'children'> {
  /** The full value: a fingerprint, a SHA-256, a key id, a serial. */
  value: string;
  /** Characters kept at the start when the value is shortened. */
  head?: number;
  /** Characters kept at the end when the value is shortened. */
  tail?: number;
  /** Show the whole value, never shortened. */
  full?: boolean;
  /** What the value is, for the copy button's name ("Copy fingerprint"). */
  label?: string;
  /** Monospace text. */
  mono?: boolean;
  /** Show the copy button. */
  copy?: boolean;
}

/** `429d38f…eb223`: the value with its middle replaced by an ellipsis, or unchanged when short enough. */
export function middleTruncate(value: string, head = 7, tail = 5): string {
  const h = Math.max(0, Math.floor(head));
  const t = Math.max(0, Math.floor(tail));
  if (value.length <= h + t + 1) return value;
  return `${value.slice(0, h)}…${t ? value.slice(-t) : ''}`;
}

/**
 * A long identifier shown short, with the full value one hover, focus or
 * copy away. The visible text is shortened in the middle (`429d38f…eb223`);
 * a tooltip on the text shows the whole value, screen readers read the whole
 * value, and the copy button copies it.
 */
const CopyableValue = React.forwardRef<HTMLSpanElement, CopyableValueProps>(function CopyableValue(
  {
    value,
    head = 7,
    tail = 5,
    full = false,
    label = 'value',
    mono = true,
    copy = true,
    className,
    ...props
  },
  ref,
) {
  const shown = full ? value : middleTruncate(value, head, tail);
  const shortened = shown !== value;
  const text = (
    <span
      data-slot="copyable-value-text"
      className={cn(
        'min-w-0',
        full ? 'break-all' : 'whitespace-nowrap',
        mono && 'font-mono text-[0.92em]',
      )}
    >
      {shortened ? (
        <>
          <span aria-hidden>{shown}</span>
          <span className="sr-only">{value}</span>
        </>
      ) : (
        value
      )}
    </span>
  );
  return (
    <span
      ref={ref}
      data-slot="copyable-value"
      className={cn('inline-flex max-w-full min-w-0 items-center gap-0.5 align-middle', className)}
      {...props}
    >
      {shortened ? (
        <Tooltip>
          <TooltipTrigger asChild>
            <span
              // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- focus opens the tooltip with the full value
              tabIndex={0}
              // A tap shows the full value too: a 44px-tall hit area on touch screens.
              className={cn('cursor-default rounded-xs', touchTargetRowClasses, focusRingClasses)}
            >
              {text}
            </span>
          </TooltipTrigger>
          <TooltipContent className="max-w-sm font-mono break-all">{value}</TooltipContent>
        </Tooltip>
      ) : (
        text
      )}
      {copy && (
        <CopyButton
          value={value}
          label={`Copy ${label}`}
          size="icon-sm"
          className={inlineButtonClasses}
        />
      )}
    </span>
  );
});

export { CopyableValue };
