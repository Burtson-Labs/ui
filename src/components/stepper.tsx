import AlertCircle from '@burtson-labs/icons/react/alert-circle';
import Check from '@burtson-labs/icons/react/check';
import ChevronDown from '@burtson-labs/icons/react/chevron-down';
import * as React from 'react';

import { cn, headingTag, type HeadingLevel } from '../lib/utils';

import { Button } from './button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './collapsible';

export type StepperStatus = 'done' | 'current' | 'upcoming' | 'error';

export interface StepperProps extends React.ComponentProps<'ol'> {
  /** Heading rank for every step title (default h3). */
  headingLevel?: HeadingLevel;
}

export interface StepperItemProps extends Omit<React.ComponentProps<'li'>, 'title'> {
  status: StepperStatus;
  /** The step's name: "Register your fingerprint". */
  title: React.ReactNode;
  /** One line shown while the step is collapsed: "Fingerprint 429d38f…eb223 registered". */
  summary?: React.ReactNode;
  /** Buttons or a badge at the end of the step's header. */
  actions?: React.ReactNode;
  /** Controlled open state of the step's content. */
  open?: boolean;
  /** Initial open state. Default: open for the current step and a step in error, closed otherwise. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Text for the toggle and the screen-reader status. */
  labels?: {
    show?: string;
    hide?: string;
    done?: string;
    current?: string;
    upcoming?: string;
    error?: string;
  };
  /** Heading rank for this title; overrides the Stepper's. */
  headingLevel?: HeadingLevel;
}

const StepperContext = React.createContext<{ headingLevel?: HeadingLevel }>({});

/**
 * A vertical list of steps with their content: finished steps fold to a
 * one-line summary, the current step is open, later steps wait folded.
 * Each folded step has a "Show steps" toggle. Use it for a setup that is done
 * once, in order (signing setup, onboarding); for a progress indicator
 * without content use Steps.
 */
const Stepper = React.forwardRef<HTMLOListElement, StepperProps>(function Stepper(
  { headingLevel, className, children, ...props },
  ref,
) {
  const value = React.useMemo(() => ({ headingLevel }), [headingLevel]);
  return (
    <StepperContext.Provider value={value}>
      <ol
        ref={ref}
        data-slot="stepper"
        className={cn('m-0 grid list-none gap-0 p-0 [counter-reset:bl-step]', className)}
        {...props}
      >
        {children}
      </ol>
    </StepperContext.Provider>
  );
});

const STATUS_TEXT: Record<StepperStatus, string> = {
  done: 'Done',
  current: 'Current step',
  upcoming: 'Not started',
  error: 'Needs attention',
};

const StepperItem = React.forwardRef<HTMLLIElement, StepperItemProps>(function StepperItem(
  {
    status,
    title,
    summary,
    actions,
    open,
    defaultOpen,
    onOpenChange,
    labels,
    headingLevel,
    className,
    children,
    ...props
  },
  ref,
) {
  const ctx = React.useContext(StepperContext);
  const Heading = headingTag(headingLevel ?? ctx.headingLevel, 3);
  const hasContent = React.Children.count(children) > 0;
  const initial = defaultOpen ?? (status === 'current' || status === 'error');
  const [isOpen, setIsOpen] = React.useState(open ?? initial);
  const shown = open ?? isOpen;
  const setOpen = (next: boolean) => {
    if (open === undefined) setIsOpen(next);
    onOpenChange?.(next);
  };
  const statusText = labels?.[status] ?? STATUS_TEXT[status];

  return (
    <Collapsible asChild open={shown} onOpenChange={setOpen}>
      <li
        ref={ref}
        data-slot="stepper-item"
        data-status={status}
        aria-current={status === 'current' ? 'step' : undefined}
        className={cn(
          'group/step relative m-0 grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-3 pb-5 [counter-increment:bl-step] last:pb-0',
          className,
        )}
        {...props}
      >
        {/* The line down to the next step's marker. */}
        <span
          aria-hidden
          data-slot="stepper-connector"
          className={cn(
            'absolute top-8 bottom-1 left-[0.875rem] w-px -translate-x-1/2 group-last/step:hidden',
            status === 'done' ? 'bg-brand/50' : 'bg-border',
          )}
        />
        <span
          aria-hidden
          data-slot="stepper-marker"
          className={cn(
            'relative z-[1] grid size-7 place-items-center rounded-full border text-xs font-semibold tabular-nums',
            status === 'done' && 'border-primary bg-primary text-primary-foreground',
            status === 'current' && 'border-brand bg-brand-soft text-brand-soft-foreground',
            status === 'upcoming' && 'border-border-strong bg-background text-muted-foreground',
            status === 'error' && 'border-destructive bg-destructive text-destructive-foreground',
            '[&:empty]:before:content-[counter(bl-step)]',
          )}
        >
          {status === 'done' ? (
            <Check className="size-3.5" />
          ) : status === 'error' ? (
            <AlertCircle className="size-3.5" />
          ) : null}
        </span>
        <div className="grid min-w-0 gap-2">
          <div className="flex min-h-7 flex-wrap items-center gap-x-3 gap-y-1">
            <Heading
              data-slot="stepper-title"
              className={cn(
                'm-0 min-w-0 text-sm font-semibold',
                status === 'upcoming' && 'text-muted-foreground',
              )}
            >
              {title}
              <span className="sr-only">{` (${statusText})`}</span>
            </Heading>
            {(actions || (hasContent && status !== 'current')) && (
              <div className="ml-auto flex shrink-0 items-center gap-2">
                {actions}
                {hasContent && status !== 'current' && (
                  <CollapsibleTrigger asChild>
                    <Button
                      variant="ghost"
                      size="xs"
                      data-slot="stepper-toggle"
                      className="text-muted-foreground hover:text-foreground"
                    >
                      {shown ? (labels?.hide ?? 'Hide steps') : (labels?.show ?? 'Show steps')}
                      <ChevronDown
                        aria-hidden
                        className={cn('transition-transform', shown && 'rotate-180')}
                      />
                    </Button>
                  </CollapsibleTrigger>
                )}
              </div>
            )}
          </div>
          {summary && !shown && (
            <p data-slot="stepper-summary" className="m-0 text-[13px] text-muted-foreground">
              {summary}
            </p>
          )}
          {hasContent && (
            <CollapsibleContent data-slot="stepper-content">
              <div className="grid gap-3 pt-1">{children}</div>
            </CollapsibleContent>
          )}
        </div>
      </li>
    </Collapsible>
  );
});

export { Stepper, StepperItem };
