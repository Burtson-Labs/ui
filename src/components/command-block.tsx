import Eye from '@burtson-labs/icons/react/eye';
import EyeOff from '@burtson-labs/icons/react/eye-off';
import * as React from 'react';

import { cn } from '../lib/utils';

import { CopyButton } from './copy-button';
import { IconButton } from './icon-button';
import { ToggleGroup, ToggleGroupItem } from './toggle-group';

export interface CommandVariant {
  /** Stable id, e.g. 'unix' or 'windows'. The id 'windows' is picked first on Windows. */
  id: string;
  /** Tab label, e.g. "macOS / Linux" or "Windows PowerShell". */
  label: string;
  /** The command or script for this platform. */
  code: string;
  /** Language name shown when there are no tabs, e.g. "bash", "powershell". */
  language?: string;
}

export interface CommandBlockProps extends Omit<React.ComponentProps<'div'>, 'title' | 'children'> {
  /** One command for every platform. Ignored when `variants` is set. */
  code?: string;
  /** The same step per platform, shown as tabs. */
  variants?: CommandVariant[];
  /** Variant shown first. Default: the 'windows' variant on Windows, otherwise the first. */
  defaultVariant?: string;
  /**
   * Blocks with the same key switch together and remember the choice in
   * localStorage, so picking Windows once shows Windows everywhere. `false`
   * keeps this block on its own.
   */
  syncKey?: string | false;
  /** What is copied, for the copy button's name ("Copy command"). */
  label?: string;
  /** A caption in the block's header, e.g. "1. Create the key". */
  title?: React.ReactNode;
  /** Scroll the code past this height. */
  maxHeight?: string;
  /** Language shown in the header for a single `code`. */
  language?: string;
  /** Name of the platform tabs for screen readers. */
  tabsLabel?: string;
  /**
   * Secret substrings inside the code (an enrollment token, a key) shown as a
   * fixed-length mask until revealed. Copy always copies the real code.
   */
  secrets?: string[];
  /** Names for the reveal toggle. */
  secretLabels?: { reveal?: string; hide?: string };
}

const SECRET_MASK = '••••••••••••';

function maskSecrets(code: string, secrets: string[]): string {
  let out = code;
  for (const secret of secrets) if (secret) out = out.split(secret).join(SECRET_MASK);
  return out;
}

const DEFAULT_SYNC_KEY = 'bl-command-variant';
const choices = new Map<string, string>();
const listeners = new Set<() => void>();

function readChoice(key: string): string | undefined {
  if (choices.has(key)) return choices.get(key);
  try {
    const saved = localStorage.getItem(key);
    if (saved) choices.set(key, saved);
    return saved ?? undefined;
  } catch {
    return undefined;
  }
}

function writeChoice(key: string, id: string) {
  choices.set(key, id);
  try {
    localStorage.setItem(key, id);
  } catch {
    // storage blocked: the choice lasts for this page
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function isWindows(): boolean {
  if (typeof navigator === 'undefined') return false;
  const nav = navigator as Navigator & { userAgentData?: { platform?: string } };
  const platform = nav.userAgentData?.platform ?? nav.platform ?? '';
  return /win/i.test(platform) || /Windows/.test(nav.userAgent);
}

/**
 * A command to copy and run, with a copy button and, for steps that differ
 * per platform, tabs (macOS / Linux, Windows PowerShell). Blocks that share
 * a `syncKey` switch together and remember the choice.
 */
const CommandBlock = React.forwardRef<HTMLDivElement, CommandBlockProps>(function CommandBlock(
  {
    code,
    variants,
    defaultVariant,
    syncKey = DEFAULT_SYNC_KEY,
    label = 'command',
    title,
    maxHeight,
    language,
    tabsLabel = 'Platform',
    secrets,
    secretLabels,
    className,
    ...props
  },
  ref,
) {
  const list = variants && variants.length ? variants : null;
  const synced = React.useSyncExternalStore(
    subscribe,
    () => (syncKey ? readChoice(syncKey) : undefined),
    () => undefined,
  );
  const [local, setLocal] = React.useState<string | undefined>(undefined);
  const fallback =
    defaultVariant ??
    (isWindows() && list?.some((v) => v.id === 'windows') ? 'windows' : list?.[0]?.id);
  const wanted = (syncKey ? synced : local) ?? fallback;
  const current = list ? (list.find((v) => v.id === wanted) ?? list[0]) : undefined;
  const text = current ? current.code : (code ?? '');
  const lang = current ? current.language : language;
  const secretList = (secrets ?? []).filter(Boolean);
  const hasSecrets = secretList.some((secret) => text.includes(secret));
  const [revealed, setRevealed] = React.useState(false);
  const shownText = hasSecrets && !revealed ? maskSecrets(text, secretList) : text;

  const choose = (id: string) => {
    if (!id) return;
    if (syncKey) writeChoice(syncKey, id);
    else setLocal(id);
  };

  const hasHeader = Boolean(title || list || lang || hasSecrets);
  const titledTabs = Boolean(title && list && list.length > 1);
  return (
    <div
      ref={ref}
      data-slot="command-block"
      className={cn(
        'relative min-w-0 overflow-hidden rounded-md border bg-code text-code-foreground',
        className,
      )}
      {...props}
    >
      {hasHeader && (
        <div
          data-slot="command-block-header"
          className={cn(
            'flex min-h-9 flex-wrap items-center gap-x-3 gap-y-1 border-b border-white/10 py-1 pl-3 text-[11.5px] text-code-foreground/80',
            // With a title and tabs, phones put the tabs on their own full-width row:
            // only the title's row leaves room for the buttons.
            titledTabs
              ? hasSecrets
                ? 'pr-3 sm:pr-[4.5rem] sm:pointer-coarse:pr-24'
                : 'pr-3 sm:pr-10 sm:pointer-coarse:pr-14'
              : hasSecrets
                ? 'pr-[4.5rem] pointer-coarse:pr-24'
                : 'pr-10 pointer-coarse:pr-14',
            'pointer-coarse:min-h-[3.25rem]',
          )}
        >
          {title && (
            <span
              className={cn(
                'font-medium text-code-foreground',
                titledTabs &&
                  (hasSecrets
                    ? 'max-sm:basis-full max-sm:pr-[4.5rem] max-sm:pointer-coarse:pr-24'
                    : 'max-sm:basis-full max-sm:pr-10 max-sm:pointer-coarse:pr-14'),
              )}
            >
              {title}
            </span>
          )}
          {list && list.length > 1 ? (
            <ToggleGroup
              type="single"
              size="sm"
              aria-label={tabsLabel}
              value={current?.id}
              onValueChange={choose}
              className={cn(
                'flex max-w-full flex-nowrap gap-1 overflow-x-auto',
                title && 'sm:ml-auto',
              )}
            >
              {list.map((v) => (
                <ToggleGroupItem
                  key={v.id}
                  value={v.id}
                  className="h-7 border-transparent px-2 text-[11.5px] font-medium text-code-foreground/80 hover:bg-white/10 hover:text-code-foreground data-[state=on]:border-white/20 data-[state=on]:bg-white/15 data-[state=on]:text-code-foreground"
                >
                  {v.label}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          ) : (
            lang && <span className={cn('font-mono', title && 'ml-auto')}>{lang}</span>
          )}
        </div>
      )}
      {hasSecrets && (
        <IconButton
          type="button"
          variant="ghost"
          size="icon-sm"
          label={
            revealed
              ? (secretLabels?.hide ?? 'Hide secrets')
              : (secretLabels?.reveal ?? 'Show secrets')
          }
          aria-pressed={revealed}
          className="absolute top-1 right-9 size-7 pointer-coarse:right-12 text-code-foreground hover:bg-white/10 hover:text-code-foreground"
          onClick={() => setRevealed((r) => !r)}
        >
          {revealed ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
        </IconButton>
      )}
      <CopyButton
        value={text}
        label={`Copy ${label}`}
        className={cn(
          'absolute right-1 size-7 text-code-foreground hover:bg-white/10 hover:text-code-foreground',
          hasHeader ? 'top-1' : 'top-1.5',
        )}
      />
      <pre
        data-slot="command-block-code"
        className={cn(
          'm-0 overflow-auto p-3 font-mono text-[12.5px] leading-5 whitespace-pre',
          !hasHeader && 'pr-10 pointer-coarse:pr-14',
        )}
        style={maxHeight ? { maxHeight } : undefined}
      >
        <code>{shownText}</code>
      </pre>
    </div>
  );
});

export { CommandBlock };
