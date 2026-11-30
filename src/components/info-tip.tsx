import Info from '@burtson-labs/icons/react/info';
import * as React from 'react';

import { cn, touchTargetClasses } from '../lib/utils';

import { IconButton } from './icon-button';
import { Popover, PopoverContent, PopoverTrigger } from './popover';

export interface InfoTipProps extends Omit<React.ComponentProps<'button'>, 'children' | 'ref'> {
  /** The button's accessible name, e.g. "About signing keys". */
  label: string;
  /** The explanation shown in the popover. */
  children: React.ReactNode;
  /** Which side of the button the popover opens on. */
  side?: 'top' | 'right' | 'bottom' | 'left';
  /** Alignment of the popover against the button. */
  align?: 'start' | 'center' | 'end';
  className?: string;
  /** Classes for the popover panel. */
  contentClassName?: string;
}

/**
 * A small (i) button that opens a short explanation in a popover. Opens on
 * click, tap or Enter, not on hover, so it works on touch screens and with a
 * keyboard; Escape or a click outside closes it. Use it to move a long
 * explanation off the page, next to the term it explains.
 */
const InfoTip = React.forwardRef<HTMLButtonElement, InfoTipProps>(function InfoTip(
  { label, children, side = 'top', align = 'center', className, contentClassName, ...props },
  ref,
) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <IconButton
          ref={ref}
          data-info-tip=""
          {...props}
          label={label}
          variant="ghost"
          size="icon-sm"
          className={cn(
            touchTargetClasses,
            'size-6 align-middle text-muted-foreground pointer-coarse:min-h-6 pointer-coarse:min-w-6 hover:text-foreground [&_svg:not([class*=size-])]:size-3.5',
            className,
          )}
        >
          <Info aria-hidden />
        </IconButton>
      </PopoverTrigger>
      <PopoverContent
        data-slot="info-tip-content"
        side={side}
        align={align}
        className={cn(
          'w-72 p-3 text-[13px] leading-relaxed text-popover-foreground',
          contentClassName,
        )}
      >
        {children}
      </PopoverContent>
    </Popover>
  );
});

export { InfoTip };
