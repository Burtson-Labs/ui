import {
  Button,
  CopyableValue,
  Input,
  Field,
  FieldLabel,
  Stepper,
  StepperItem,
} from '@burtson-labs/ui';

export default function StepperDemo() {
  return (
    <Stepper aria-label="Signing setup" className="w-full max-w-xl">
      <StepperItem status="done" title="Create your master key" summary="Created offline on Nov 12">
        <p className="m-0 text-sm text-muted-foreground">Run the key tool on an offline machine.</p>
      </StepperItem>
      <StepperItem
        status="done"
        title="Register your fingerprint"
        summary={
          <>
            Fingerprint{' '}
            <CopyableValue
              value="429d38f266dddca7af113500bd89886e817a851d0bdc7524b36d9882aedeb223"
              label="fingerprint"
            />{' '}
            registered
          </>
        }
      >
        <p className="m-0 text-sm text-muted-foreground">
          Paste the fingerprint the key tool printed.
        </p>
      </StepperItem>
      <StepperItem status="current" title="Certify the signing key">
        <Field>
          <FieldLabel htmlFor="keyset">Signed keyset</FieldLabel>
          <Input id="keyset" placeholder="Paste keyset.json" />
        </Field>
        <div>
          <Button size="sm">Upload keyset</Button>
        </div>
      </StepperItem>
      <StepperItem status="upcoming" title="Publish your first policy">
        <p className="m-0 text-sm text-muted-foreground">Draft, approve and publish.</p>
      </StepperItem>
    </Stepper>
  );
}
