import * as React from 'react';

import { cn } from '../lib/utils';

export interface DangerZoneProps extends Omit<React.ComponentProps<'section'>, 'title'> {
  /** Heading; default "Danger zone". */
  title?: React.ReactNode;
}

/**
 * A section for actions that cannot be undone (suspend, delete, revoke),
 * outlined in the danger colour and kept at the end of a page. Each action is
 * a DangerZoneItem.
 */
const DangerZone = React.forwardRef<HTMLElement, DangerZoneProps>(function DangerZone(
  { title = 'Danger zone', className, children, ...props },
  ref,
) {
  const headingId = React.useId();
  return (
    <section
      ref={ref}
      data-slot="danger-zone"
      aria-labelledby={headingId}
      className={cn('grid gap-2', className)}
      {...props}
    >
      <h3 id={headingId} className="m-0 text-sm font-semibold text-destructive">
        {title}
      </h3>
      <div className="divide-y divide-destructive/30 rounded-lg border border-destructive/50 bg-card px-4 text-card-foreground">
        {children}
      </div>
    </section>
  );
});

export interface DangerZoneItemProps extends Omit<React.ComponentProps<'div'>, 'title'> {
  /** What the action does: "Suspend this organization". */
  title: React.ReactNode;
  /** One line on the consequence. */
  description?: React.ReactNode;
  /** The button, usually destructive, that opens a confirmation. */
  action: React.ReactNode;
}

/** One action in a DangerZone: title and consequence on the left, the button on the right. */
const DangerZoneItem = React.forwardRef<HTMLDivElement, DangerZoneItemProps>(
  function DangerZoneItem({ title, description, action, className, ...props }, ref) {
    return (
      <div
        ref={ref}
        data-slot="danger-zone-item"
        className={cn(
          'flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6',
          className,
        )}
        {...props}
      >
        <div className="grid min-w-0 gap-0.5">
          <p className="m-0 text-sm font-medium">{title}</p>
          {description && <p className="m-0 text-[13px] text-muted-foreground">{description}</p>}
        </div>
        <div className="flex shrink-0 items-center gap-2">{action}</div>
      </div>
    );
  },
);

export { DangerZone, DangerZoneItem };
