// CopyableValue, SecretValue, CommandBlock, DescriptionList, Stepper and InfoTip (0.20.0).
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  CommandBlock,
  CopyableValue,
  DescriptionList,
  InfoTip,
  middleTruncate,
  SecretValue,
  Stepper,
  StepperItem,
  DangerZone,
  DangerZoneItem,
  SettingRow,
  SettingRows,
  TypeToConfirmDialog,
} from '@burtson-labs/ui';

const HASH = '429d38f266dddca7af113500bd89886e817a851d0bdc7524b36d9882aedeb223';

function stubClipboard() {
  const writeText = vi.fn(() => Promise.resolve());
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
  return writeText;
}

describe('middleTruncate', () => {
  it('keeps head and tail with an ellipsis, and short values whole', () => {
    expect(middleTruncate(HASH)).toBe('429d38f…eb223');
    expect(middleTruncate(HASH, 4, 4)).toBe('429d…b223');
    expect(middleTruncate('abc1234567890')).toBe('abc1234567890');
    expect(middleTruncate('abcdefghijklmn', 7, 5)).toBe('abcdefg…jklmn');
    expect(middleTruncate(HASH, 6, 0)).toBe('429d38…');
  });
});

describe('CopyableValue', () => {
  it('shows the short form, reads the full value and copies it', async () => {
    const writeText = stubClipboard();
    const { container } = render(<CopyableValue value={HASH} label="fingerprint" />);
    const root = container.querySelector('[data-slot=copyable-value]')!;
    expect(root).not.toBeNull();
    expect(
      within(root as HTMLElement)
        .getByText('429d38f…eb223')
        ?.hasAttribute('aria-hidden'),
    ).toBe(true);
    expect(
      within(root as HTMLElement)
        .getByText(HASH)
        ?.classList.contains('sr-only'),
    ).toBe(true);
    await userEvent.click(screen.getByRole('button', { name: 'Copy fingerprint' }));
    expect(writeText).toHaveBeenCalledWith(HASH);
  });

  it('shows the tooltip with the full value on keyboard focus', async () => {
    render(<CopyableValue value={HASH} copy={false} />);
    expect(screen.queryByRole('button')).toBeNull();
    await userEvent.tab();
    expect((await screen.findByRole('tooltip'))?.textContent).toContain(HASH);
  });

  it('leaves short values and `full` alone, with no tooltip trigger', () => {
    const { rerender, container } = render(<CopyableValue value="acme-2026b" />);
    expect(screen.getByText('acme-2026b')?.hasAttribute('aria-hidden')).toBe(false);
    expect(container.querySelector('[tabindex="0"]')).toBeNull();
    rerender(<CopyableValue value={HASH} full />);
    expect(screen.getByText(HASH)).toBeTruthy();
  });
});

describe('SecretValue', () => {
  it('masks by default, reveals with an aria-pressed toggle, copies without revealing', async () => {
    const writeText = stubClipboard();
    const { container } = render(<SecretValue value="bai_live_123456" label="API key" />);
    const root = container.querySelector('[data-slot=secret-value]')!;
    expect(root?.getAttribute('data-state')).toBe('masked');
    expect(screen.queryByText('bai_live_123456')).toBeNull();
    expect(screen.getByText('API key hidden')?.classList.contains('sr-only')).toBe(true);
    await userEvent.click(screen.getByRole('button', { name: 'Copy API key' }));
    expect(writeText).toHaveBeenCalledWith('bai_live_123456');
    expect(root?.getAttribute('data-state')).toBe('masked');
    const toggle = screen.getByRole('button', { name: 'Show API key' });
    expect(toggle?.getAttribute('aria-pressed')).toBe('false');
    await userEvent.click(toggle);
    expect(screen.getByText('bai_live_123456')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Hide API key' })?.getAttribute('aria-pressed')).toBe(
      'true',
    );
  });

  it('shows writeOnly text and no buttons when there is no value', () => {
    render(<SecretValue label="Client secret" writeOnly="Set · expires Mar 3" />);
    expect(screen.getByText('Set · expires Mar 3')).toBeTruthy();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('honours revealable, copy and maskLength', () => {
    render(<SecretValue value="x" label="token" revealable={false} copy={false} maskLength={4} />);
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByText('••••')).toBeTruthy();
  });
});

describe('CommandBlock', () => {
  const variants = [
    { id: 'unix', label: 'macOS / Linux', code: 'shasum -a 256 tool.mjs', language: 'bash' },
    {
      id: 'windows',
      label: 'Windows PowerShell',
      code: 'Get-FileHash -Algorithm SHA256 tool.mjs',
      language: 'powershell',
    },
  ];
  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  it('copies a single command', async () => {
    const writeText = stubClipboard();
    render(<CommandBlock code="npm ci" label="install command" />);
    await userEvent.click(screen.getByRole('button', { name: 'Copy install command' }));
    expect(writeText).toHaveBeenCalledWith('npm ci');
  });

  it('switches platform tabs together across blocks and remembers the choice', async () => {
    const writeText = stubClipboard();
    render(
      <>
        <CommandBlock variants={variants} syncKey="test-sync" title="Check" />
        <CommandBlock
          variants={variants.map((v) => ({ ...v, code: `${v.code} #2` }))}
          syncKey="test-sync"
        />
      </>,
    );
    expect(screen.getByText('shasum -a 256 tool.mjs')).toBeTruthy();
    const groups = screen.getAllByRole('radiogroup', { name: 'Platform' });
    expect(groups).toHaveLength(2);
    await userEvent.click(within(groups[0]!).getByRole('radio', { name: 'Windows PowerShell' }));
    expect(screen.getByText('Get-FileHash -Algorithm SHA256 tool.mjs')).toBeTruthy();
    expect(screen.getByText('Get-FileHash -Algorithm SHA256 tool.mjs #2')).toBeTruthy();
    expect(localStorage.getItem('test-sync')).toBe('windows');
    await userEvent.click(screen.getAllByRole('button', { name: 'Copy command' })[0]!);
    expect(writeText).toHaveBeenCalledWith('Get-FileHash -Algorithm SHA256 tool.mjs');
  });

  it('keeps an unsynced block on its own and honours defaultVariant', async () => {
    render(
      <>
        <CommandBlock variants={variants} syncKey={false} defaultVariant="windows" />
        <CommandBlock variants={variants} syncKey={false} />
      </>,
    );
    expect(screen.getByText('Get-FileHash -Algorithm SHA256 tool.mjs')).toBeTruthy();
    expect(screen.getByText('shasum -a 256 tool.mjs')).toBeTruthy();
    await act(async () => {
      await userEvent.click(screen.getAllByRole('radio', { name: 'macOS / Linux' })[0]!);
    });
    expect(screen.getAllByText('shasum -a 256 tool.mjs')).toHaveLength(2);
  });
});

describe('DescriptionList', () => {
  it('renders terms and values in a dl, with an (i) for info', async () => {
    const { container } = render(
      <DescriptionList
        items={[
          { term: 'Plan', value: 'Active' },
          { term: 'Expires', value: 'Dec 4', info: 'Devices fall back to lockdown after this.' },
        ]}
      />,
    );
    const dl = container.querySelector('dl[data-slot=description-list]')!;
    expect(dl.querySelectorAll('dt')).toHaveLength(2);
    expect(dl.querySelectorAll('dd')[0]?.textContent).toContain('Active');
    await userEvent.click(screen.getByRole('button', { name: 'About expires' }));
    expect(await screen.findByText('Devices fall back to lockdown after this.')).toBeTruthy();
  });
});

describe('InfoTip', () => {
  it('opens on click and closes on Escape', async () => {
    render(<InfoTip label="About signing keys">The master key never leaves your machine.</InfoTip>);
    const button = screen.getByRole('button', { name: 'About signing keys' });
    expect(button?.getAttribute('aria-expanded')).toBe('false');
    await userEvent.click(button);
    expect(await screen.findByText('The master key never leaves your machine.')).toBeTruthy();
    expect(button?.getAttribute('aria-expanded')).toBe('true');
    await userEvent.keyboard('{Escape}');
    expect(button?.getAttribute('aria-expanded')).toBe('false');
  });
});

describe('Stepper', () => {
  function Setup() {
    return (
      <Stepper aria-label="Signing setup">
        <StepperItem status="done" title="Create your master key" summary="Created offline">
          <p>Run the key tool.</p>
        </StepperItem>
        <StepperItem status="current" title="Register your fingerprint">
          <p>Paste the fingerprint.</p>
        </StepperItem>
        <StepperItem status="upcoming" title="Certify the signing key">
          <p>Sign the keyset.</p>
        </StepperItem>
      </Stepper>
    );
  }

  it('opens the current step, folds the rest with summaries and status text', () => {
    render(<Setup />);
    const list = screen.getByRole('list', { name: 'Signing setup' });
    const items = within(list).getAllByRole('listitem');
    expect(items[1]?.getAttribute('aria-current')).toBe('step');
    expect(items[0]?.getAttribute('data-status')).toBe('done');
    expect(screen.getByRole('heading', { name: /Create your master key\s*\(Done\)/ })).toBeTruthy();
    expect(
      screen.getByRole('heading', { name: /Register your fingerprint\s*\(Current step\)/ }),
    ).toBeTruthy();
    expect(screen.getByText('Created offline')).toBeTruthy();
    expect(screen.queryByText('Run the key tool.')).toBeNull();
    expect(screen.getByText('Paste the fingerprint.')).toBeTruthy();
    // The current step has no toggle; the others do.
    expect(screen.getAllByRole('button', { name: /Show steps/ })).toHaveLength(2);
  });

  it('shows and hides a folded step with an aria-expanded toggle', async () => {
    render(<Setup />);
    const toggle = screen.getAllByRole('button', { name: /Show steps/ })[0]!;
    expect(toggle?.getAttribute('aria-expanded')).toBe('false');
    await userEvent.click(toggle);
    expect(toggle?.getAttribute('aria-expanded')).toBe('true');
    expect(toggle?.textContent).toContain('Hide steps');
    expect(screen.getByText('Run the key tool.')).toBeTruthy();
    expect(screen.queryByText('Created offline')).toBeNull();
  });

  it('supports controlled open, labels and heading level', async () => {
    const onOpenChange = vi.fn();
    render(
      <Stepper headingLevel={2}>
        <StepperItem
          status="error"
          title="Upload"
          open={false}
          onOpenChange={onOpenChange}
          labels={{ show: 'Details', error: 'Failed' }}
        >
          <p>Body</p>
        </StepperItem>
      </Stepper>,
    );
    expect(screen.getByRole('heading', { level: 2, name: /Upload\s*\(Failed\)/ })).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: /Details/ }));
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.queryByText('Body')).toBeNull();
  });
});

describe('CommandBlock secrets', () => {
  it('masks secrets until revealed and always copies the real code', async () => {
    const writeText = stubClipboard();
    const code = '{ "enrollmentToken": "tok_SECRET_123" }';
    render(
      <CommandBlock code={code} secrets={['tok_SECRET_123']} syncKey={false} label="policy" />,
    );
    expect(screen.queryByText(code)).toBeNull();
    expect(screen.getByText('{ "enrollmentToken": "••••••••••••" }')).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: 'Copy policy' }));
    expect(writeText).toHaveBeenCalledWith(code);
    const toggle = screen.getByRole('button', { name: 'Show secrets' });
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    await userEvent.click(toggle);
    expect(screen.getByText(code)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Hide secrets' }).getAttribute('aria-pressed')).toBe(
      'true',
    );
  });
});

describe('SettingRow, DangerZone, TypeToConfirmDialog', () => {
  it('labels the control and shows description, info and learn more', async () => {
    const { container } = render(
      <SettingRows title="Approval" data-testid="rows">
        <SettingRow
          label="Single-admin approval"
          htmlFor="self"
          description="One person can draft and publish."
          learnMoreHref="/guides/approval"
          info="Two-person review is safer."
          control={<input id="self" type="checkbox" />}
          data-testid="row"
        />
      </SettingRows>,
    );
    expect(screen.getByRole('region', { name: 'Approval' })).toBeTruthy();
    const control = screen.getByLabelText('Single-admin approval');
    const describedBy = control.getAttribute('aria-describedby') ?? '';
    expect(document.getElementById(describedBy)?.textContent).toContain(
      'One person can draft and publish.',
    );
    expect(screen.getByRole('link', { name: 'Learn more' }).getAttribute('href')).toBe(
      '/guides/approval',
    );
    expect(container.querySelector('[data-testid=row][data-slot=setting-row]')).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: 'About single-admin approval' }));
    expect(await screen.findByText('Two-person review is safer.')).toBeTruthy();
  });

  it("merges aria-describedby with the control's own", () => {
    render(
      <>
        <span id="extra">Extra</span>
        <SettingRow
          label="Retention"
          description="Days to keep."
          descriptionId="ret-desc"
          control={<input aria-label="Retention" aria-describedby="extra" />}
        />
      </>,
    );
    expect(screen.getByLabelText('Retention').getAttribute('aria-describedby')).toBe(
      'extra ret-desc',
    );
  });

  it('renders a danger zone with its items', () => {
    render(
      <DangerZone data-testid="dz">
        <DangerZoneItem
          title="Suspend"
          description="Devices stop getting policy."
          action={<button type="button">Suspend</button>}
        />
      </DangerZone>,
    );
    expect(screen.getByRole('region', { name: 'Danger zone' })).toBeTruthy();
    expect(screen.getByText('Devices stop getting policy.')).toBeTruthy();
  });

  it('enables the action only after the exact text, closes when it resolves', async () => {
    const onConfirm = vi.fn(() => Promise.resolve());
    const onOpenChange = vi.fn();
    render(
      <TypeToConfirmDialog
        open
        onOpenChange={onOpenChange}
        title="Suspend acme?"
        description="The console becomes read-only."
        confirmText="acme"
        confirmLabel="Suspend organization"
        onConfirm={onConfirm}
      />,
    );
    const action = screen.getByRole<HTMLButtonElement>('button', {
      name: 'Suspend organization',
    });
    expect(action.disabled).toBe(true);
    const field = screen.getByLabelText(/Type\s*acme\s*to confirm/);
    await userEvent.type(field, 'acm');
    expect(action.disabled).toBe(true);
    await userEvent.type(field, 'e');
    expect(action.disabled).toBe(false);
    await userEvent.click(action);
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('stays open when onConfirm throws', async () => {
    const onOpenChange = vi.fn();
    render(
      <TypeToConfirmDialog
        open
        onOpenChange={onOpenChange}
        title="Delete key?"
        confirmText="k1"
        confirmLabel="Delete"
        onConfirm={() => Promise.reject(new Error('no'))}
      />,
    );
    await userEvent.type(screen.getByLabelText(/to confirm/), 'k1{Enter}');
    expect(onOpenChange).not.toHaveBeenCalledWith(false);
  });
});
