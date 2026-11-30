import { useState } from 'react';

import { Button, TypeToConfirmDialog } from '@burtson-labs/ui';

export default function TypeToConfirmDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="destructive" onClick={() => setOpen(true)}>
        Suspend acme
      </Button>
      <TypeToConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="Suspend acme?"
        description="The console becomes read-only for its members, and devices keep their cached policy until it expires."
        confirmText="acme"
        confirmLabel="Suspend organization"
        onConfirm={() => new Promise((resolve) => setTimeout(resolve, 600))}
      />
    </>
  );
}
