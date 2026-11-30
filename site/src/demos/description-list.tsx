import { Badge, DescriptionList } from '@burtson-labs/ui';

export default function DescriptionListDemo() {
  return (
    <DescriptionList
      className="w-full max-w-md"
      items={[
        { term: 'Plan', value: 'Active' },
        { term: 'Status', value: <Badge variant="success">Published</Badge> },
        {
          term: 'Expires',
          value: 'Dec 4, 2026 (in 5 days)',
          info: 'Devices fall back to their lockdown profile if the policy is not published again before then.',
        },
        { term: 'Approved by', value: 'Alex Rivera' },
      ]}
    />
  );
}
