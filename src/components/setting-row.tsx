import * as React from 'react';

import { cn } from '../lib/utils';

import { InfoTip } from './info-tip';

export interface SettingRowProps extends Omit<React.ComponentProps<'div'>, 'children'> {
  /** The setting's name. With `htmlFor`, a label for that control. */
  label: React.ReactNode;
  /** One line on what the setting does. */
  description?: React.ReactNode;
  /** The control: a Switch, a Select, a Button. */
  control: React.ReactNode;
  /** The control's id, so the name labels it. */
  htmlFor?: string;
  /** A longer explanation behind an (i) button next to the name. */
  info?: React.ReactNode;
  /** The (i) button's name; default "About <label>" when the label is text. */
  infoLabel?: string;
  /** A "Learn more" link after the description. */
  learnMoreHref?: string;
  /** Text of the link. */
  learnMoreLabel?: string;
  /** Id for the description (generated when left out). */
  descriptionId?: string;
}

/**
 * One setting: the name and a one-line description on the left, the control
 * on the right; on phones the control drops below. When `control` is a
 * single element it gets `aria-describedby` pointing at the description
 * (merged with its own). Put several in a
 * SettingRows for a bordered list with a divider between rows.
 */
const SettingRow = React.forwardRef<HTMLDivElement, SettingRowProps>(function SettingRow(
  {
    label,
    description,
    control,
    htmlFor,
    info,
    infoLabel,
    learnMoreHref,
    learnMoreLabel = 'Learn more',
    descriptionId,
    className,
    ...props
  },
  ref,
) {
  const generatedId = React.useId();
  const descId = descriptionId ?? `${generatedId}-description`;
  const hasDescription = Boolean(description || learnMoreHref);
  const Name = htmlFor ? 'label' : 'span';
  // A single control element is described by the description (merged with its own aria-describedby).
  const describedControl =
    hasDescription && React.isValidElement<{ 'aria-describedby'?: string }>(control)
      ? React.cloneElement(control, {
          'aria-describedby': [control.props['aria-describedby'], descId].filter(Boolean).join(' '),
        })
      : control;
  return (
    <div
      ref={ref}
      data-slot="setting-row"
      className={cn(
        'flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6',
        className,
      )}
      {...props}
    >
      <div className="grid min-w-0 gap-0.5">
        <div className="flex items-center gap-1">
          <Name
            data-slot="setting-row-label"
            htmlFor={htmlFor}
            className="text-sm font-medium text-foreground"
          >
            {label}
          </Name>
          {info && (
            <InfoTip
              label={
                infoLabel ??
                (typeof label === 'string' ? `About ${label.toLowerCase()}` : 'More information')
              }
              className="-my-1"
            >
              {info}
            </InfoTip>
          )}
        </div>
        {hasDescription && (
          <p
            id={descId}
            data-slot="setting-row-description"
            className="m-0 text-[13px] text-muted-foreground"
          >
            {description}
            {learnMoreHref && (
              <>
                {description ? ' ' : null}
                <a
                  href={learnMoreHref}
                  className="font-medium text-brand underline-offset-4 hover:underline"
                >
                  {learnMoreLabel}
                </a>
              </>
            )}
          </p>
        )}
      </div>
      <div
        data-slot="setting-row-control"
        className="flex shrink-0 items-center gap-2 sm:justify-end"
      >
        {describedControl}
      </div>
    </div>
  );
});

export interface SettingRowsProps extends Omit<React.ComponentProps<'section'>, 'title'> {
  /** A heading above the rows. */
  title?: React.ReactNode;
  /** One line under the heading. */
  description?: React.ReactNode;
}

/** A bordered group of SettingRows with a divider between rows and an optional heading. */
const SettingRows = React.forwardRef<HTMLElement, SettingRowsProps>(function SettingRows(
  { title, description, className, children, ...props },
  ref,
) {
  const headingId = React.useId();
  return (
    <section
      ref={ref}
      data-slot="setting-rows"
      aria-labelledby={title ? headingId : undefined}
      className={cn('grid gap-2', className)}
      {...props}
    >
      {(title || description) && (
        <div className="grid gap-0.5">
          {title && (
            <h3 id={headingId} className="m-0 text-sm font-semibold">
              {title}
            </h3>
          )}
          {description && <p className="m-0 text-[13px] text-muted-foreground">{description}</p>}
        </div>
      )}
      <div className="divide-y divide-border rounded-lg border bg-card px-4 text-card-foreground">
        {children}
      </div>
    </section>
  );
});

export { SettingRow, SettingRows };
