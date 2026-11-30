import Eye from '@burtson-labs/icons/react/eye';
import EyeOff from '@burtson-labs/icons/react/eye-off';
import * as React from 'react';

import { cn, touchTargetClasses } from '../lib/utils';

import { CopyButton } from './copy-button';
import { IconButton } from './icon-button';

/** A compact icon button inside a line of text: 28px, with a 44px hit area on touch screens. */
const inlineButtonClasses = cn(
  touchTargetClasses,
  'size-7 shrink-0 pointer-coarse:min-h-7 pointer-coarse:min-w-7 [&_svg:not([class*=size-])]:size-3.5',
);

export interface SecretValueProps extends Omit<React.ComponentProps<'span'>, 'children'> {
  /** The secret, when the API returns it. Leave it out for a write-only secret. */
  value?: string;
  /** What it is, for the buttons' names: "API key" gives "Show API key", "Copy API key". */
  label: string;
  /** Offer a show/hide toggle. On by default when there is a value. */
  revealable?: boolean;
  /** Offer a copy button (copies without revealing). On by default when there is a value. */
  copy?: boolean;
  /** Shown instead of the mask when there is no value, e.g. "Set · expires Mar 3". */
  writeOnly?: React.ReactNode;
  /** Number of dots in the mask; fixed, so the mask never tells the secret's length. */
  maskLength?: number;
  /** Start revealed. */
  defaultRevealed?: boolean;
  /** Names for the toggle, before the label. */
  labels?: { reveal?: string; hide?: string; copy?: string };
}

/**
 * A secret shown read-only: masked by default, with a show/hide toggle and a
 * copy button that copies without revealing. A secret the API never returns
 * (write-only) shows `writeOnly` instead, such as "Set · expires Mar 3".
 */
const SecretValue = React.forwardRef<HTMLSpanElement, SecretValueProps>(function SecretValue(
  {
    value,
    label,
    revealable,
    copy,
    writeOnly,
    maskLength = 12,
    defaultRevealed = false,
    labels,
    className,
    ...props
  },
  ref,
) {
  const [revealed, setRevealed] = React.useState(defaultRevealed);
  const has = value !== undefined;
  const canReveal = has && (revealable ?? true);
  const canCopy = has && (copy ?? true);
  const show = labels?.reveal ?? 'Show';
  const hide = labels?.hide ?? 'Hide';
  const copyName = labels?.copy ?? 'Copy';

  if (!has) {
    return (
      <span
        ref={ref}
        data-slot="secret-value"
        data-state="write-only"
        className={cn('inline-flex items-center text-sm text-muted-foreground', className)}
        {...props}
      >
        {writeOnly ?? 'Not set'}
      </span>
    );
  }

  const visible = revealed && canReveal;
  return (
    <span
      ref={ref}
      data-slot="secret-value"
      data-state={visible ? 'revealed' : 'masked'}
      className={cn('inline-flex max-w-full min-w-0 items-center gap-0.5 align-middle', className)}
      {...props}
    >
      <span
        data-slot="secret-value-text"
        className={cn(
          'min-w-0 font-mono text-[0.92em]',
          visible ? 'break-all' : 'tracking-wider whitespace-nowrap',
        )}
      >
        {visible ? (
          value
        ) : (
          <>
            <span aria-hidden>{'•'.repeat(Math.max(1, maskLength))}</span>
            <span className="sr-only">{`${label} hidden`}</span>
          </>
        )}
      </span>
      {canReveal && (
        <IconButton
          type="button"
          variant="ghost"
          size="icon-sm"
          label={`${visible ? hide : show} ${label}`}
          aria-pressed={visible}
          className={inlineButtonClasses}
          onClick={() => setRevealed((r) => !r)}
        >
          {visible ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
        </IconButton>
      )}
      {canCopy && (
        <CopyButton
          value={value}
          label={`${copyName} ${label}`}
          size="icon-sm"
          className={inlineButtonClasses}
        />
      )}
    </span>
  );
});

export { SecretValue };
