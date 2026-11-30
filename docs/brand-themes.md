# Brand themes

`@burtson-labs/ui` ships light and dark palettes, a radius and type families for four product brands: Bandit, Stealth, Burtson Labs and Bandit Enterprise. Without a brand the default Burtson theme (purple accent) applies, unchanged. The docs site page is [ui.burtson.ai/docs/brand-themes](https://ui.burtson.ai/docs/brand-themes).

The values live in [`src/tokens.ts`](../src/tokens.ts) (`brandThemes`). `npm run theme` writes them to `src/styles/brands.css`, published as `@burtson-labs/ui/brands.css`; `theme.css` is not changed by them.

## Select a brand

Tailwind CSS v4:

```css
@import 'tailwindcss';
@import '@burtson-labs/ui/theme.css';
@import '@burtson-labs/ui/brands.css';
@source '../node_modules/@burtson-labs/ui/dist';
```

Without Tailwind, import `@burtson-labs/ui/styles.css` and then `@burtson-labs/ui/brands.css`.

```html
<html data-brand="bandit" class="dark">
  <!-- bandit | stealth | burtson | enterprise -->
</html>
```

`data-brand` composes with the light and dark switch: `class="dark"` or `data-theme="dark"` on the same element, an ancestor or a descendant selects the brand's dark palette. A subtree can carry its own `data-brand`. Each brand sets every colour variable, `--radius` (the `rounded-*` scale follows it), and `--font-display`, `--font-sans`, `--font-mono` and `--font-label`. Set `data-brand` on `<html>` so the body font follows the brand.

## MUI

```ts
import { createBurtsonTheme } from '@burtson-labs/ui/mui';

const theme = createBurtsonTheme({ brand: 'stealth', mode: 'dark' });
```

The brand's palette, radius scale, body and mono fonts, and heading family, weight and case replace the defaults. `accent`, `palette` and `density` still apply on top. `burtsonPalette({ brand, mode })` returns the palette alone.

## In code

```ts
import {
  brandNames,
  brandRadius,
  brandThemes,
  getBrandPalette,
  isBrandName,
} from '@burtson-labs/ui/tokens';

getBrandPalette('bandit', 'dark').primary; // '#65d3bd'
brandThemes.burtson.fonts.display; // 'Newsreader, "Iowan Old Style", Georgia, …'
brandRadius('stealth').md; // '0.1875rem'
isBrandName('enterprise'); // true
```

## Fonts

The kit does not ship font files. Load the families each brand names, self-hosted as woff2 with `font-display: swap` (all are SIL OFL; Google Fonts CSS is fine for prototypes). Until a family loads, the next one in the stack is used.

- Bandit: Inter (display 600, tight tracking, and body), Barlow Condensed for navigation and labels, JetBrains Mono.
- Stealth: Barlow Condensed 600 uppercase for display, Inter, JetBrains Mono.
- Burtson Labs: Newsreader for display, Inter, JetBrains Mono for metadata.
- Bandit Enterprise: Inter and JetBrains Mono.

```css
@font-face {
  font-family: 'Barlow Condensed';
  font-weight: 600;
  font-display: swap;
  src: url('/fonts/BarlowCondensed-SemiBold.woff2') format('woff2');
}
/* A Tailwind utility for the display family: font-heading */
@theme inline {
  --font-heading: var(--font-display);
}
```

## Brand marks

Scout, the illustrated Bandit mascot, appears only on Bandit surfaces (banditailabs.com, the Bandit apps, console empty states and onboarding); never on Stealth surfaces, never as a logo and never in the seal. The seal, a silver ninja on an ink disc in a paper ring, is the Burtson Labs company mark and may appear in any site footer as "by Burtson Labs". The Stealth ninja is always silver `#6b7280`; it is never recoloured white, cyan or mint (the one exception is a video end card over dark footage).

## How the palettes are built

Each brand defines its page background, surfaces, text, muted text, line and primary colour (and a danger colour for Burtson Labs and Bandit Enterprise); those values are used as given. Stealth's light palette (for docs) defines only background, ink and brass-ink; its surface, muted text and line are mixed from the background and ink. The other tokens are derived: in light palettes cards and popovers are the background lightened toward white and the brand's tinted surface becomes `surface-muted`, `muted` and the base of `secondary`; `brand-soft` and `accent` are the primary mixed into the surface. Text tones are checked at 4.5:1 on every surface they sit on and the field border (`input`) at 3:1, and stepped if they fall short (none of the brief's values needed it). Success, warning, info and recording keep the kit's colours. `border` is the brand's line colour and is decorative; `input` is the 3:1 boundary.

## Swatches

### Bandit (`data-brand="bandit"`)

| Token                  | Light     | Dark      |
| ---------------------- | --------- | --------- |
| `--background`         | `#fafbf9` | `#0e1013` |
| `--surface`            | `#fdfdfd` | `#14171b` |
| `--surface-muted`      | `#f0f3ef` | `#181b20` |
| `--foreground`         | `#172622` | `#e6e9ee` |
| `--muted-foreground`   | `#56665f` | `#98a1ad` |
| `--border`             | `#dbe1db` | `#2a2f36` |
| `--input`              | `#7e8983` | `#6c7076` |
| `--primary`            | `#126958` | `#65d3bd` |
| `--primary-foreground` | `#ffffff` | `#0e1013` |
| `--brand`              | `#126958` | `#65d3bd` |
| `--brand-soft`         | `#e6eeed` | `#1c2f2e` |
| `--destructive`        | `#c92d3f` | `#ef5b65` |

Radius `0.625rem` (10px). Display Inter, body Inter, mono JetBrains Mono, labels Barlow Condensed.

### Stealth (`data-brand="stealth"`)

| Token                  | Light     | Dark      |
| ---------------------- | --------- | --------- |
| `--background`         | `#f4f3ef` | `#111315` |
| `--surface`            | `#fbfaf9` | `#1a1d20` |
| `--surface-muted`      | `#eae9e5` | `#1e2225` |
| `--foreground`         | `#16181b` | `#eceae4` |
| `--muted-foreground`   | `#5f6061` | `#a3a7a6` |
| `--border`             | `#d7d7d3` | `#32373d` |
| `--input`              | `#7c7d7c` | `#737677` |
| `--primary`            | `#7a5a22` | `#c9a46a` |
| `--primary-foreground` | `#ffffff` | `#111315` |
| `--brand`              | `#7a5a22` | `#c9a46a` |
| `--brand-soft`         | `#eeeae4` | `#2e2a23` |
| `--destructive`        | `#c92d3f` | `#ef5b65` |

Radius `0.1875rem` (3px). Display Barlow Condensed, body Inter, mono JetBrains Mono, labels Barlow Condensed.

### Burtson Labs (`data-brand="burtson"`)

| Token                  | Light     | Dark      |
| ---------------------- | --------- | --------- |
| `--background`         | `#f6f4ee` | `#121412` |
| `--surface`            | `#fbfbf8` | `#1b1e1b` |
| `--surface-muted`      | `#ece8dd` | `#1f221f` |
| `--foreground`         | `#1d2420` | `#ece8dd` |
| `--muted-foreground`   | `#5a615c` | `#a3a89f` |
| `--border`             | `#d6d2c6` | `#2e332e` |
| `--input`              | `#7e8077` | `#71726b` |
| `--primary`            | `#1f5c4f` | `#7cc4ad` |
| `--primary-foreground` | `#ffffff` | `#121412` |
| `--brand`              | `#1f5c4f` | `#7cc4ad` |
| `--brand-soft`         | `#e5ebe7` | `#23302b` |
| `--destructive`        | `#a74c2f` | `#ef5b65` |

Radius `0.125rem` (2px). Display Newsreader, body Inter, mono JetBrains Mono, labels JetBrains Mono.

### Bandit Enterprise (`data-brand="enterprise"`)

| Token                  | Light     | Dark      |
| ---------------------- | --------- | --------- |
| `--background`         | `#ffffff` | `#0d1a1e` |
| `--surface`            | `#ffffff` | `#13252a` |
| `--surface-muted`      | `#f2f7f8` | `#17292e` |
| `--foreground`         | `#102d34` | `#e3eef0` |
| `--muted-foreground`   | `#506871` | `#93aab0` |
| `--border`             | `#d6e2e5` | `#23393f` |
| `--input`              | `#788c92` | `#66787d` |
| `--primary`            | `#066c78` | `#5cc2cf` |
| `--primary-foreground` | `#ffffff` | `#0d1a1e` |
| `--brand`              | `#066c78` | `#5cc2cf` |
| `--brand-soft`         | `#e6f0f2` | `#1a353a` |
| `--destructive`        | `#a64232` | `#ef5b65` |

Radius `0.5rem` (8px). Display Inter, body Inter, mono JetBrains Mono, labels Inter.
