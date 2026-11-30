import { Button, DangerZone, DangerZoneItem } from '@burtson-labs/ui';

export default function DangerZoneDemo() {
  return (
    <DangerZone className="w-full max-w-xl">
      <DangerZoneItem
        title="Suspend this organization"
        description="The console becomes read-only and devices stop getting a fresh policy."
        action={
          <Button size="sm" variant="destructive">
            Suspend
          </Button>
        }
      />
      <DangerZoneItem
        title="Revoke the signing key"
        description="Publishing fails until a new key is certified."
        action={
          <Button size="sm" variant="outline">
            Revoke
          </Button>
        }
      />
    </DangerZone>
  );
}
