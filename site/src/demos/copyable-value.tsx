import { CopyableValue, DescriptionList, Toaster } from '@burtson-labs/ui';

export default function CopyableValueDemo() {
  return (
    <div className="w-full max-w-md">
      <DescriptionList
        items={[
          {
            term: 'Fingerprint',
            value: (
              <CopyableValue
                value="429d38f266dddca7af113500bd89886e817a851d0bdc7524b36d9882aedeb223"
                label="fingerprint"
              />
            ),
          },
          { term: 'Key id', value: <CopyableValue value="acme-online-2026-10" label="key id" /> },
          {
            term: 'Commit',
            value: <CopyableValue value="2561f7fefb49c1d2a3e4" head={7} tail={0} label="commit" />,
          },
        ]}
      />
      <Toaster />
    </div>
  );
}
