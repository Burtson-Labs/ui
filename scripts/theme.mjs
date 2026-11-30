#!/usr/bin/env node
// Writes src/styles/theme.css and src/styles/brands.css from src/tokens.ts.
// Run with --check in CI to fail when someone edits one without the other.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { fail, say } from './log.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'src/styles/theme.css');
const BRANDS_OUT = join(ROOT, 'src/styles/brands.css');
const {
  light,
  dark,
  radius,
  shadow,
  motion,
  duration,
  easing,
  fontSans,
  fontMono,
  brandNames,
  brandThemes,
} = await import('../src/tokens.ts');

const vars = (palette, indent) =>
  Object.entries(palette)
    .map(([k, v]) => `${indent}--${k}: ${v};`)
    .join('\n');

const css = `/*
 * Burtson UI theme for Tailwind CSS v4. Generated from src/tokens.ts by
 * scripts/theme.mjs; edit the tokens, not this file.
 *
 *   @import 'tailwindcss';
 *   @import '@burtson-labs/ui/theme.css';
 *   @source '../node_modules/@burtson-labs/ui/dist';
 *
 * Light is the default. Put \`class="dark"\` or \`data-theme="dark"\` on <html>
 * (or any subtree) for the dark palette.
 */

@custom-variant dark (&:where(.dark, .dark *, [data-theme='dark'], [data-theme='dark'] *));

:root {
${vars(light, '  ')}
  --radius: ${radius.md};
${Object.entries(duration)
  .map(([k, v]) => `  --duration-${k}: ${v}ms;`)
  .join('\n')}
${Object.entries(easing)
  .map(([k, v]) => `  --ease-${k}: ${v};`)
  .join('\n')}
  color-scheme: light;
}

.dark,
[data-theme='dark'] {
${vars(dark, '  ')}
  color-scheme: dark;
}

@theme inline {
${Object.keys(light)
  .map((k) => `  --color-${k}: var(--${k});`)
  .join('\n')}
  /* Controls 8-10px, panels 10-12px, pills only for tags and status. */
  --radius-xs: calc(var(--radius) * 0.6);
  --radius-sm: calc(var(--radius) * 0.8);
  --radius-md: var(--radius);
  --radius-lg: calc(var(--radius) * 1.2);
  --radius-xl: calc(var(--radius) * 1.6);
  /* Borders carry hierarchy; shadows stay quiet except on floating surfaces:
     lg for popovers, menus and toasts, xl for dialogs and sheets. */
  --shadow-xs: ${shadow.xs};
  --shadow-sm: ${shadow.sm};
  --shadow-md: ${shadow.md};
  --shadow-lg: ${shadow.lg};
  --shadow-xl: ${shadow.xl};
  --shadow-focus: ${shadow.focus};
  --font-sans: ${fontSans};
  --font-mono: ${fontMono};
  /* Every transition-* utility runs on the motion tokens unless it says otherwise. */
  --default-transition-duration: var(--duration-fast);
  --default-transition-timing-function: var(--ease-standard);
${Object.entries(motion.animations)
  .map(([k, v]) => `  --animate-${k}: ${v};`)
  .join('\n')}
}

${Object.entries(motion.keyframes)
  .map(
    ([name, frames]) =>
      `@keyframes ${name} {\n${Object.entries(frames)
        .map(
          ([at, props]) =>
            `  ${at} {\n${Object.entries(props)
              .map(([k, v]) => `    ${k}: ${v};`)
              .join('\n')}\n  }`,
        )
        .join('\n')}\n}`,
  )
  .join('\n')}

@media (prefers-reduced-motion: reduce) {
  *,
  ::before,
  ::after {
    animation-duration: 1ms !important;
    transition-duration: 1ms !important;
    scroll-behavior: auto !important;
  }
}

/*
 * Touch screens: 44px targets for buttons and fields (Apple HIG, WCAG 2.5.5)
 * without making the desktop chunkier. In the base layer at zero specificity,
 * so a utility can opt a control out (\`pointer-coarse:min-h-8\` on a button in
 * a dense header). Link-styled buttons stay inline text. Checkboxes, radios,
 * switches and tabs keep their size and grow an invisible hit area instead
 * (touchTargetClasses).
 */
@layer base {
  @media (pointer: coarse) {
    :where([data-slot='button']:not([data-variant='link']), [data-slot='icon-button'], [data-slot='combobox-trigger']) {
      min-height: 44px;
      min-width: 44px;
    }
    :where([data-slot='input'], [data-slot='select-trigger'], [data-slot='native-select'], [data-slot='number-input']) {
      min-height: 44px;
    }
  }
}

/*
 * Default keyboard-focus outline for every component, in the base layer at
 * zero specificity: a component that draws its own focus (inputs' ring, the
 * command palette's field) overrides it with a utility. Unlayered, it beat
 * those utilities and doubled up (a red box inside the command palette).
 */
@layer base {
  :where([data-slot]):focus-visible {
    outline: 2px solid var(--ring);
    outline-offset: 2px;
  }
  @media (forced-colors: active) {
    :where([data-slot]):focus-visible {
      outline: 2px solid Highlight;
    }
  }
}

@layer base {
  * {
    border-color: var(--color-border);
  }
  :focus-visible {
    outline-color: var(--color-ring);
  }
  html,
  body {
    background: var(--color-background);
    color: var(--color-foreground);
  }
  body {
    font-family: var(--font-sans);
  }
  ::selection {
    background: color-mix(in srgb, var(--color-brand) 28%, transparent);
  }
}
`;

// Brand themes: a separate stylesheet, so theme.css (the default Burtson
// theme) is unchanged for apps that do not opt in. `html[...]` outranks
// theme.css's `:root` whatever the import order; the dark selectors (two
// classes or attributes) outrank both `.dark` and the light brand block.
const darkScopes = ['.dark', "[data-theme='dark']"];
const brandBlock = (name) => {
  const t = brandThemes[name];
  const sel = `[data-brand='${name}']`;
  const fonts = [
    `  --radius: ${t.radius};`,
    `  --font-display: ${t.fonts.display};`,
    `  --font-sans: ${t.fonts.body};`,
    `  --font-mono: ${t.fonts.mono};`,
    `  --font-label: ${t.fonts.label};`,
  ].join('\n');
  const darkSel = [
    ...darkScopes.map((d) => `${d}${sel}`),
    ...darkScopes.map((d) => `${d} ${sel}`),
    ...darkScopes.map((d) => `${sel} ${d}`),
  ].join(',\n');
  return `/* ${t.label} */
html${sel},
${sel} {
${vars(t.light, '  ')}
${fonts}
  color-scheme: light;
}

${darkSel} {
${vars(t.dark, '  ')}
  color-scheme: dark;
}`;
};

const brandsCss = `/*
 * Burtson UI brand themes. Generated from src/tokens.ts by scripts/theme.mjs;
 * edit the tokens, not this file.
 *
 * Import after the theme (Tailwind) or the precompiled stylesheet:
 *
 *   @import '@burtson-labs/ui/theme.css';
 *   @import '@burtson-labs/ui/brands.css';
 *
 * Then put data-brand="${brandNames.join('|')}" on <html> or any subtree.
 * It composes with the light and dark switch (class="dark" or
 * data-theme="dark"). Without data-brand the default Burtson theme applies.
 * Font files are not included; load the families named in --font-display,
 * --font-sans, --font-mono and --font-label yourself.
 */

${brandNames.map(brandBlock).join('\n\n')}
`;

const outputs = [
  [OUT, css, 'src/styles/theme.css'],
  [BRANDS_OUT, brandsCss, 'src/styles/brands.css'],
];
if (process.argv.includes('--check')) {
  let stale = false;
  for (const [file, text, label] of outputs) {
    let current = '';
    try {
      current = readFileSync(file, 'utf8');
    } catch {
      /* Missing counts as stale. */
    }
    if (current !== text) {
      fail(`${label} is stale; run npm run theme`);
      stale = true;
    }
  }
  if (stale) process.exit(1);
  say('theme.css and brands.css match tokens.ts');
} else {
  for (const [file, text] of outputs) writeFileSync(file, text);
  say('wrote src/styles/theme.css and src/styles/brands.css');
}
