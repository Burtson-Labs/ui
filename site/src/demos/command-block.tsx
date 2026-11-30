import { CommandBlock, Toaster } from '@burtson-labs/ui';

const check = [
  {
    id: 'unix',
    label: 'macOS / Linux',
    code: 'shasum -a 256 stealth-policy.mjs',
    language: 'bash',
  },
  {
    id: 'windows',
    label: 'Windows PowerShell',
    code: 'Get-FileHash -Algorithm SHA256 stealth-policy.mjs',
    language: 'powershell',
  },
];

const enroll = [
  {
    id: 'unix',
    label: 'macOS / Linux',
    code: 'stealth enroll --org acme --token tok_9fK2mQ7xLp',
    language: 'bash',
  },
  {
    id: 'windows',
    label: 'Windows PowerShell',
    code: 'stealth.exe enroll --org acme --token tok_9fK2mQ7xLp',
    language: 'powershell',
  },
];

export default function CommandBlockDemo() {
  return (
    <div className="grid w-full max-w-xl gap-3">
      <CommandBlock
        title="Check the download"
        variants={check}
        syncKey="demo-command"
        label="check command"
      />
      <CommandBlock
        title="Enroll this machine"
        variants={enroll}
        syncKey="demo-command"
        secrets={['tok_9fK2mQ7xLp']}
        label="enroll command"
      />
      <Toaster />
    </div>
  );
}
