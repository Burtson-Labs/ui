import { Button, SettingRow, SettingRows, Switch } from '@burtson-labs/ui';

export default function SettingRowDemo() {
  return (
    <SettingRows title="Policy approval" className="w-full max-w-xl">
      <SettingRow
        label="Single-admin approval"
        htmlFor="self-approval"
        description="One person can draft, approve and publish."
        info="Two-person review means a second admin approves every revision before it is published."
        control={<Switch id="self-approval" />}
      />
      <SettingRow
        label="Approvers"
        description="Owners and security admins."
        learnMoreHref="#roles"
        control={
          <Button size="sm" variant="outline">
            Manage
          </Button>
        }
      />
    </SettingRows>
  );
}
