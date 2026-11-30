import * as React from 'react';

import { cn } from '../lib/utils';

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from './alert-dialog';
import { Button } from './button';
import { Input } from './input';

export interface TypeToConfirmDialogProps extends Omit<
  React.ComponentProps<typeof AlertDialogContent>,
  'title' | 'children'
> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: React.ReactNode;
  /** The consequence, in a sentence or two. */
  description?: React.ReactNode;
  /** What the person types to enable the action: the organization's slug, the key's name. */
  confirmText: string;
  /** The action button: "Suspend organization". */
  confirmLabel: string;
  /** Runs on confirm. The dialog closes when it resolves and stays open if it throws. */
  onConfirm: () => void | Promise<unknown>;
  /** Disables the buttons while the action runs (set by the caller). */
  busy?: boolean;
  labels?: {
    /** The field's label; `{confirmText}` is replaced. Default "Type {confirmText} to confirm". */
    prompt?: string;
    cancel?: string;
  };
}

/**
 * A confirmation for an action that cannot be undone: the destructive button
 * stays disabled until the person types `confirmText` exactly. Closes when
 * `onConfirm` resolves; stays open (with the typed text) if it throws.
 */
const TypeToConfirmDialog = React.forwardRef<HTMLDivElement, TypeToConfirmDialogProps>(
  function TypeToConfirmDialog(
    {
      open,
      onOpenChange,
      title,
      description,
      confirmText,
      confirmLabel,
      onConfirm,
      busy = false,
      labels,
      className,
      ...props
    },
    ref,
  ) {
    const [typed, setTyped] = React.useState('');
    const [running, setRunning] = React.useState(false);
    const inputId = React.useId();
    React.useEffect(() => {
      if (!open) setTyped('');
    }, [open]);
    const matches = typed === confirmText;
    const disabled = busy || running;
    const prompt = (labels?.prompt ?? 'Type {confirmText} to confirm').split('{confirmText}');

    const confirm = async () => {
      if (!matches || disabled) return;
      setRunning(true);
      try {
        await onConfirm();
        onOpenChange(false);
      } catch {
        // The caller reports the error; keep the dialog open to try again.
      } finally {
        setRunning(false);
      }
    };

    return (
      <AlertDialog open={open} onOpenChange={onOpenChange}>
        <AlertDialogContent
          ref={ref}
          data-slot="type-to-confirm"
          className={cn(className)}
          {...props}
        >
          <AlertDialogHeader>
            <AlertDialogTitle>{title}</AlertDialogTitle>
            {description && <AlertDialogDescription>{description}</AlertDialogDescription>}
          </AlertDialogHeader>
          <form
            className="grid gap-1.5"
            onSubmit={(event) => {
              event.preventDefault();
              void confirm();
            }}
          >
            <label htmlFor={inputId} className="text-[13px] text-muted-foreground">
              {prompt.map((part, i) => (
                <React.Fragment key={i}>
                  {i > 0 && (
                    <strong className="font-mono font-semibold text-foreground">
                      {confirmText}
                    </strong>
                  )}
                  {part}
                </React.Fragment>
              ))}
            </label>
            <Input
              id={inputId}
              value={typed}
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              className="font-mono"
              disabled={disabled}
              onChange={(event) => setTyped(event.target.value)}
            />
          </form>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={disabled}>{labels?.cancel ?? 'Cancel'}</AlertDialogCancel>
            <Button
              variant="destructive"
              disabled={!matches || disabled}
              loading={running || busy}
              onClick={() => void confirm()}
            >
              {confirmLabel}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    );
  },
);

export { TypeToConfirmDialog };
