import { InfoTip } from '@burtson-labs/ui';

export default function InfoTipDemo() {
  return (
    <p className="m-0 flex items-center gap-1 text-sm">
      Master key fingerprint
      <InfoTip label="About the master key">
        The master key signs the list of keys allowed to sign your policy. It stays offline; only
        its fingerprint is registered here.
      </InfoTip>
    </p>
  );
}
