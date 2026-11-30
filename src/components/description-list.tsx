import * as React from 'react';

import { cn } from '../lib/utils';

import { InfoTip } from './info-tip';

export interface DescriptionListItem {
  /** The label: "Plan", "Expires". */
  term: React.ReactNode;
  /** The value. */
  value: React.ReactNode;
  /** A short explanation, behind an (i) button next to the term. */
  info?: React.ReactNode;
  /** The (i) button's name; default "About <term>" when the term is text. */
  infoLabel?: string;
}

export interface DescriptionListProps extends Omit<React.ComponentProps<'dl'>, 'children'> {
  items: DescriptionListItem[];
  /**
   * `inline`: terms in a column beside their values, stacking on phones.
   * `stacked`: each term above its value.
   */
  layout?: 'inline' | 'stacked';
}

/**
 * Label and value pairs (a summary, the details of a record) as a semantic
 * <dl>. Inline by default, with terms in their own column; below 640px each
 * term sits above its value. Rows with an `info` get an (i) explanation.
 */
const DescriptionList = React.forwardRef<HTMLDListElement, DescriptionListProps>(
  function DescriptionList({ items, layout = 'inline', className, ...props }, ref) {
    return (
      <dl
        ref={ref}
        data-slot="description-list"
        data-layout={layout}
        className={cn(
          'm-0 grid p-0 text-sm',
          layout === 'inline'
            ? 'grid-cols-1 gap-y-3 sm:grid-cols-[minmax(8rem,max-content)_minmax(0,1fr)] sm:gap-x-6 sm:gap-y-2'
            : 'grid-cols-1 gap-y-3',
          className,
        )}
        {...props}
      >
        {items.map((item, i) => (
          <div
            key={i}
            data-slot="description-list-item"
            className={cn(
              'grid gap-0.5',
              layout === 'inline' && 'sm:col-span-2 sm:grid-cols-subgrid sm:items-baseline',
            )}
          >
            <dt
              data-slot="description-list-term"
              className="m-0 flex items-center gap-1 text-[13px] text-muted-foreground"
            >
              {item.term}
              {item.info && (
                <InfoTip
                  label={
                    item.infoLabel ??
                    (typeof item.term === 'string'
                      ? `About ${item.term.toLowerCase()}`
                      : 'More information')
                  }
                  className="-my-1"
                >
                  {item.info}
                </InfoTip>
              )}
            </dt>
            <dd
              data-slot="description-list-value"
              className="m-0 min-w-0 break-words text-foreground"
            >
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
    );
  },
);

export { DescriptionList };
