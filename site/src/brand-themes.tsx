import {
  Alert,
  AlertDescription,
  AlertTitle,
  Badge,
  brandNames,
  brandThemes,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Checkbox,
  Field,
  Input,
  Label,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  type BrandName,
  type ColorToken,
} from '@burtson-labs/ui';

import { Code } from './code';
import { H1, H2, P } from './pages';

/** The tokens shown in each brand's swatch table. */
const swatchTokens: ColorToken[] = [
  'background',
  'surface',
  'surface-muted',
  'foreground',
  'muted-foreground',
  'border',
  'input',
  'primary',
  'primary-foreground',
  'brand',
  'brand-soft',
  'destructive',
];

const firstFamily = (stack: string) => stack.split(',')[0]!.replace(/"/g, '');
const px = (rem: string) => `${Math.round(parseFloat(rem) * 16)}px`;

function Swatch({ value }: { value: string }) {
  return (
    <span className="flex items-center gap-2">
      <span className="size-5 shrink-0 rounded-sm border" style={{ background: value }} />
      <span className="font-mono text-xs">{value}</span>
    </span>
  );
}

/** Kit components inside a data-brand scope; light or dark follows the site. */
export function BrandSample({ brand }: { brand: BrandName }) {
  const t = brandThemes[brand];
  return (
    <div
      data-brand={brand}
      data-testid={`brand-sample-${brand}`}
      className="grid gap-4 rounded-lg border bg-background p-4 text-foreground sm:p-6"
    >
      <div className="grid gap-1">
        <p
          className="text-xs tracking-wider text-muted-foreground uppercase"
          style={{ fontFamily: 'var(--font-label)' }}
        >
          {t.label} · data-brand=&quot;{brand}&quot;
        </p>
        <h3
          className="text-2xl"
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: t.heading.fontWeight,
            letterSpacing: t.heading.letterSpacing,
            textTransform: t.heading.textTransform,
          }}
        >
          Workspace settings
        </h3>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Model access</CardTitle>
            <CardDescription>Choose where prompts are sent.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <Field label="Workspace name">
              <Input defaultValue="Research" />
            </Field>
            <Label>
              <Switch defaultChecked /> Local models only
            </Label>
            <Label>
              <Checkbox defaultChecked /> Show every command before it runs
            </Label>
            <div className="flex flex-wrap gap-2">
              <Button>Save</Button>
              <Button variant="secondary">Cancel</Button>
              <Button variant="outline">Export</Button>
              <Button variant="destructive">Delete</Button>
            </div>
          </CardContent>
        </Card>
        <div className="grid content-start gap-4">
          <Tabs defaultValue="activity">
            <TabsList>
              <TabsTrigger value="activity">Activity</TabsTrigger>
              <TabsTrigger value="members">Members</TabsTrigger>
            </TabsList>
            <TabsContent value="activity" className="pt-3 text-sm text-muted-foreground">
              12 runs today. <code className="font-mono text-foreground">npm run build</code>
            </TabsContent>
            <TabsContent value="members" className="pt-3 text-sm text-muted-foreground">
              4 members.
            </TabsContent>
          </Tabs>
          <div className="flex flex-wrap gap-2">
            <Badge>Default</Badge>
            <Badge variant="secondary">Secondary</Badge>
            <Badge variant="brand">Brand</Badge>
            <Badge variant="success">Success</Badge>
          </div>
          <Alert variant="brand">
            <AlertTitle>Policy updated</AlertTitle>
            <AlertDescription>New sign-ins use the organisation&apos;s policy.</AlertDescription>
          </Alert>
          <Alert variant="destructive">
            <AlertTitle>Connector failed</AlertTitle>
            <AlertDescription>The Slack token was revoked.</AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}

function BrandSection({ brand }: { brand: BrandName }) {
  const t = brandThemes[brand];
  return (
    <section aria-labelledby={`brand-${brand}`} className="grid gap-4">
      <H2>
        <span id={`brand-${brand}`}>
          {t.label} <code className="font-mono text-base text-muted-foreground">{brand}</code>
        </span>
      </H2>
      <BrandSample brand={brand} />
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[30rem] text-sm">
          <caption className="sr-only">{t.label} colour tokens</caption>
          <thead className="bg-muted/50 text-left">
            <tr>
              <th scope="col" className="px-3 py-2 font-medium">
                Token
              </th>
              <th scope="col" className="px-3 py-2 font-medium">
                Light
              </th>
              <th scope="col" className="px-3 py-2 font-medium">
                Dark
              </th>
            </tr>
          </thead>
          <tbody>
            {swatchTokens.map((token) => (
              <tr key={token} className="border-t">
                <th scope="row" className="px-3 py-2 text-left font-mono text-xs font-normal">
                  --{token}
                </th>
                <td className="px-3 py-2">
                  <Swatch value={t.light[token]} />
                </td>
                <td className="px-3 py-2">
                  <Swatch value={t.dark[token]} />
                </td>
              </tr>
            ))}
            <tr className="border-t">
              <th scope="row" className="px-3 py-2 text-left font-mono text-xs font-normal">
                --radius
              </th>
              <td colSpan={2} className="px-3 py-2 font-mono text-xs">
                {t.radius} ({px(t.radius)})
              </td>
            </tr>
            {(['display', 'body', 'mono', 'label'] as const).map((role) => (
              <tr key={role} className="border-t">
                <th scope="row" className="px-3 py-2 text-left font-mono text-xs font-normal">
                  {role === 'body'
                    ? '--font-sans'
                    : role === 'mono'
                      ? '--font-mono'
                      : `--font-${role}`}
                </th>
                <td colSpan={2} className="px-3 py-2 text-xs">
                  {firstFamily(t.fonts[role])}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function BrandThemes() {
  return (
    <article>
      <H1 lead="Light and dark palettes, radius and type families for Bandit, Stealth, Burtson Labs and Bandit Enterprise. Without a brand the default Burtson theme applies, unchanged.">
        Brand themes
      </H1>
      <H2>Select a brand</H2>
      <P>
        Import <code>brands.css</code> after the theme, then set <code>data-brand</code> on{' '}
        <code>&lt;html&gt;</code>. It composes with the light and dark switch: <code>class</code>{' '}
        <code>&quot;dark&quot;</code> or <code>data-theme=&quot;dark&quot;</code> on the same
        element, an ancestor or a descendant selects the brand&apos;s dark palette.
      </P>
      <Code
        lang="css"
        code={`@import 'tailwindcss';
@import '@burtson-labs/ui/theme.css';
@import '@burtson-labs/ui/brands.css';
@source '../node_modules/@burtson-labs/ui/dist';`}
      />
      <Code
        className="mt-3"
        lang="tsx"
        code={`<html data-brand="bandit" class="dark">  <!-- bandit | stealth | burtson | enterprise -->`}
      />
      <P>
        <br />
        Each brand sets every colour variable, <code>--radius</code> (the radius scale follows it),
        and <code>--font-display</code>, <code>--font-sans</code>, <code>--font-mono</code> and{' '}
        <code>--font-label</code>. The Tailwind utilities (<code>bg-primary</code>,{' '}
        <code>text-muted-foreground</code>, <code>rounded-md</code>) pick the brand up with no other
        change. A subtree can carry its own <code>data-brand</code>, as the previews on this page
        do. Without Tailwind, import <code>@burtson-labs/ui/styles.css</code> and then{' '}
        <code>@burtson-labs/ui/brands.css</code>.
      </P>
      <H2>MUI</H2>
      <Code
        code={`import { createBurtsonTheme } from '@burtson-labs/ui/mui';

const theme = createBurtsonTheme({ brand: 'stealth', mode: 'dark' });`}
      />
      <P>
        <br />
        The brand&apos;s palette, radius scale, body and mono fonts, and heading family, weight and
        case replace the defaults. <code>accent</code>, <code>palette</code> and{' '}
        <code>density</code> still apply on top.
      </P>
      <H2>In code</H2>
      <Code
        code={`import { brandNames, brandRadius, brandThemes, getBrandPalette, isBrandName } from '@burtson-labs/ui/tokens';

getBrandPalette('bandit', 'dark').primary; // '#65d3bd'
brandThemes.burtson.fonts.display;         // 'Newsreader, "Iowan Old Style", Georgia, …'
brandRadius('stealth').md;                 // '0.1875rem'`}
      />
      <H2>Fonts</H2>
      <P>
        The kit does not ship font files. Load the families each brand names, self-hosted as woff2
        with <code>font-display: swap</code> (all are SIL OFL; Google Fonts is fine for prototypes).
        Bandit: Inter, Barlow Condensed for navigation and labels, JetBrains Mono. Stealth: Barlow
        Condensed 600 uppercase for display, Inter, JetBrains Mono. Burtson Labs: Newsreader for
        display, Inter, JetBrains Mono for metadata. Bandit Enterprise: Inter and JetBrains Mono.
        Until a family loads, the next one in the stack is used. This site does not load Barlow
        Condensed or Newsreader, so the previews below show the fallbacks.
      </P>
      <Code
        lang="css"
        code={`@font-face {
  font-family: 'Barlow Condensed';
  font-weight: 600;
  font-display: swap;
  src: url('/fonts/BarlowCondensed-SemiBold.woff2') format('woff2');
}
/* A Tailwind utility for the display family: font-heading */
@theme inline {
  --font-heading: var(--font-display);
}`}
      />
      <H2>Brand marks</H2>
      <P>
        Scout, the illustrated Bandit mascot, appears only on Bandit surfaces (banditailabs.com, the
        Bandit apps, console empty states and onboarding); never on Stealth surfaces, never as a
        logo and never in the seal. The seal, a silver ninja on an ink disc in a paper ring, is the
        Burtson Labs company mark and may appear in any site footer as &quot;by Burtson Labs&quot;.
        The Stealth ninja is always silver <code>#6b7280</code>; it is never recoloured white, cyan
        or mint (the one exception is a video end card over dark footage).
      </P>
      <div className="mt-6 grid gap-10">
        {brandNames.map((brand) => (
          <BrandSection key={brand} brand={brand} />
        ))}
      </div>
    </article>
  );
}
