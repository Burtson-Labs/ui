import { DescriptionList, SecretValue, Toaster } from '@burtson-labs/ui';

export default function SecretValueDemo() {
  return (
    <div className="w-full max-w-md">
      <DescriptionList
        items={[
          {
            term: 'Channel key',
            value: <SecretValue value="chk_live_7Qm2x9Lr4Tz8" label="channel key" />,
          },
          {
            term: 'Client secret',
            value: <SecretValue label="client secret" writeOnly="Set · expires Mar 3, 2027" />,
          },
        ]}
      />
      <Toaster />
    </div>
  );
}
