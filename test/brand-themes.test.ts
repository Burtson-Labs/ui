import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import { burtsonPalette, createBurtsonTheme } from '../src/mui';
import {
  brandNames,
  brandRadius,
  brandThemes,
  contrast,
  dark,
  getBrandPalette,
  isBrandName,
  light,
  type BrandName,
  type Palette,
} from '../src/tokens';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const modes = ['light', 'dark'] as const;

// The values the 2026-11-29 brand brief defines, per brand and mode. A change
// here is a brand decision, not a refactor.
const brief: Record<BrandName, Record<'light' | 'dark', Partial<Palette>>> = {
  bandit: {
    light: {
      background: '#fafbf9',
      'surface-muted': '#f0f3ef',
      foreground: '#172622',
      'muted-foreground': '#56665f',
      border: '#dbe1db',
      primary: '#126958',
      brand: '#126958',
      ring: '#126958',
    },
    dark: {
      background: '#0e1013',
      surface: '#14171b',
      'surface-raised': '#1b1f24',
      foreground: '#e6e9ee',
      'muted-foreground': '#98a1ad',
      border: '#2a2f36',
      primary: '#65d3bd',
      brand: '#65d3bd',
      ring: '#65d3bd',
    },
  },
  stealth: {
    light: { background: '#f4f3ef', foreground: '#16181b', primary: '#7a5a22', brand: '#7a5a22' },
    dark: {
      background: '#111315',
      surface: '#1a1d20',
      'surface-raised': '#22262a',
      border: '#32373d',
      foreground: '#eceae4',
      'muted-foreground': '#a3a7a6',
      primary: '#c9a46a',
      brand: '#c9a46a',
      ring: '#c9a46a',
    },
  },
  burtson: {
    light: {
      background: '#f6f4ee',
      'surface-muted': '#ece8dd',
      foreground: '#1d2420',
      'muted-foreground': '#5a615c',
      border: '#d6d2c6',
      primary: '#1f5c4f',
      destructive: '#a74c2f',
    },
    dark: {
      background: '#121412',
      surface: '#1b1e1b',
      foreground: '#ece8dd',
      'muted-foreground': '#a3a89f',
      border: '#2e332e',
      primary: '#7cc4ad',
    },
  },
  enterprise: {
    light: {
      background: '#ffffff',
      'surface-muted': '#f2f7f8',
      foreground: '#102d34',
      'muted-foreground': '#506871',
      border: '#d6e2e5',
      primary: '#066c78',
      destructive: '#a64232',
    },
    dark: {
      background: '#0d1a1e',
      surface: '#13252a',
      foreground: '#e3eef0',
      'muted-foreground': '#93aab0',
      border: '#23393f',
      primary: '#5cc2cf',
    },
  },
};

describe('brand palettes', () => {
  it('lists the four brands', () => {
    expect([...brandNames]).toEqual(['bandit', 'stealth', 'burtson', 'enterprise']);
    expect(Object.keys(brandThemes).sort()).toEqual([...brandNames].sort());
    expect(isBrandName('stealth')).toBe(true);
    expect(isBrandName('purple')).toBe(false);
  });

  for (const name of brandNames)
    for (const mode of modes) {
      const p = getBrandPalette(name, mode);
      describe(`${name} ${mode}`, () => {
        it('fills every colour token with a hex value', () => {
          expect(Object.keys(p).sort()).toEqual(Object.keys(light).sort());
          for (const [token, value] of Object.entries(p))
            expect(value, token).toMatch(/^#[0-9a-f]{6}$/);
        });

        it('uses the brief values unchanged', () => {
          expect(p).toMatchObject(brief[name][mode]);
        });

        it('text meets 4.5:1 on every surface it sits on', () => {
          for (const bg of [
            'background',
            'surface',
            'surface-raised',
            'surface-muted',
            'card',
            'popover',
            'muted',
          ] as const)
            expect(contrast(p.foreground, p[bg]), `foreground on ${bg}`).toBeGreaterThanOrEqual(
              4.5,
            );
          for (const bg of ['background', 'surface', 'card', 'muted'] as const)
            expect(
              contrast(p['muted-foreground'], p[bg]),
              `muted-foreground on ${bg}`,
            ).toBeGreaterThanOrEqual(4.5);
          expect(contrast(p.brand, p.background), 'brand (link) text').toBeGreaterThanOrEqual(4.5);
        });

        it('filled tones carry their foreground at 4.5:1', () => {
          for (const fill of [
            'primary',
            'secondary',
            'accent',
            'brand-soft',
            'destructive',
            'success',
            'warning',
            'info',
            'recording',
            'code',
            'card',
            'popover',
          ] as const)
            expect(
              contrast(p[fill], p[`${fill}-foreground`]),
              `${fill}-foreground on ${fill}`,
            ).toBeGreaterThanOrEqual(4.5);
        });

        it('UI boundaries meet 3:1 (field border, focus ring, primary fill)', () => {
          for (const bg of [
            'background',
            'surface',
            'surface-raised',
            'surface-muted',
            'muted',
          ] as const)
            expect(contrast(p.input, p[bg]), `input on ${bg}`).toBeGreaterThanOrEqual(3);
          expect(contrast(p.ring, p.background), 'ring').toBeGreaterThanOrEqual(3);
          expect(contrast(p.primary, p.background), 'primary fill').toBeGreaterThanOrEqual(3);
        });
      });
    }

  it('gives each brand its radius and fonts', () => {
    expect(brandThemes.bandit.radius).toBe('0.625rem');
    expect(brandThemes.stealth.radius).toBe('0.1875rem');
    expect(brandThemes.burtson.radius).toBe('0.125rem');
    expect(brandThemes.enterprise.radius).toBe('0.5rem');
    expect(brandRadius('stealth')).toMatchObject({ md: '0.1875rem', full: '9999px' });
    expect(brandRadius('bandit')).toMatchObject({ xs: '0.375rem', sm: '0.5rem', xl: '1rem' });
    expect(brandThemes.stealth.fonts.display).toMatch(/^"Barlow Condensed"/);
    expect(brandThemes.burtson.fonts.display).toMatch(/^Newsreader/);
    expect(brandThemes.bandit.fonts.label).toMatch(/^"Barlow Condensed"/);
    for (const name of brandNames) {
      expect(brandThemes[name].fonts.body).toMatch(/^Inter/);
      expect(brandThemes[name].fonts.mono).toMatch(/^"JetBrains Mono"/);
    }
  });

  it('throws on an unknown brand', () => {
    expect(() => getBrandPalette('purple' as BrandName, 'light')).toThrow(/Unknown brand/);
  });
});

describe('brands.css', () => {
  const css = readFileSync(join(ROOT, 'src/styles/brands.css'), 'utf8');

  it('is generated from tokens.ts (theme.mjs --check)', () => {
    const r = spawnSync(
      process.execPath,
      ['--experimental-strip-types', '--no-warnings', 'scripts/theme.mjs', '--check'],
      { cwd: ROOT, encoding: 'utf8' },
    );
    expect(r.stderr).toBe('');
    expect(r.status).toBe(0);
  });

  it('generates the same output twice', () => {
    const run = () =>
      spawnSync(
        process.execPath,
        [
          '--experimental-strip-types',
          '--no-warnings',
          '--input-type=module',
          '-e',
          "const t = await import('./src/tokens.ts'); process.stdout.write(JSON.stringify(t.brandThemes));",
        ],
        { cwd: ROOT, encoding: 'utf8' },
      ).stdout;
    const a = run();
    expect(a.length).toBeGreaterThan(1000);
    expect(run()).toBe(a);
  });

  it('writes a light and a dark block per brand with every token', () => {
    for (const name of brandNames) {
      const lightBlock = css.match(
        new RegExp(`html\\[data-brand='${name}'\\],\\n\\[data-brand='${name}'\\] \\{([^}]*)\\}`),
      )?.[1];
      const darkBlock = css.match(
        new RegExp(`\\[data-brand='${name}'\\] \\[data-theme='dark'\\] \\{([^}]*)\\}`),
      )?.[1];
      expect(lightBlock, name).toBeTruthy();
      expect(darkBlock, name).toBeTruthy();
      for (const [token, value] of Object.entries(brandThemes[name].light))
        expect(lightBlock).toContain(`--${token}: ${value};`);
      for (const [token, value] of Object.entries(brandThemes[name].dark))
        expect(darkBlock).toContain(`--${token}: ${value};`);
      expect(lightBlock).toContain(`--radius: ${brandThemes[name].radius};`);
      expect(lightBlock).toContain(`--font-display: ${brandThemes[name].fonts.display};`);
    }
  });

  it('composes with the dark switch on the same element, an ancestor or a descendant', () => {
    expect(css).toContain(
      [
        ".dark[data-brand='stealth'],",
        "[data-theme='dark'][data-brand='stealth'],",
        ".dark [data-brand='stealth'],",
        "[data-theme='dark'] [data-brand='stealth'],",
        "[data-brand='stealth'] .dark,",
        "[data-brand='stealth'] [data-theme='dark'] {",
      ].join('\n'),
    );
  });

  it('leaves the default theme alone', () => {
    const theme = readFileSync(join(ROOT, 'src/styles/theme.css'), 'utf8');
    expect(theme).not.toContain('data-brand');
    expect(css).not.toMatch(/(^|\n):root/);
    expect(light.primary).toBe('#8f0bc7');
    expect(dark.brand).toBe('#c65ef1');
  });

  it('matches the snapshot', () => {
    expect(css).toMatchSnapshot();
  });
});

describe('MUI brand themes', () => {
  it('uses the brand palette, radius and fonts', () => {
    const t = createBurtsonTheme({ brand: 'stealth', mode: 'dark' });
    expect(t.palette.primary.main).toBe('#c9a46a');
    expect(t.palette.primary.contrastText).toBe(brandThemes.stealth.dark['primary-foreground']);
    expect(t.palette.background.default).toBe('#111315');
    expect(t.shape.borderRadius).toBe(3);
    expect(t.typography.h1.fontFamily).toMatch(/^"Barlow Condensed"/);
    expect(t.typography.h1.textTransform).toBe('uppercase');
    expect(t.typography.fontFamily).toMatch(/^Inter/);
  });

  it('keeps every brand legible in MUI', () => {
    for (const brand of brandNames)
      for (const mode of modes) {
        const t = createBurtsonTheme({ brand, mode });
        expect(
          contrast(t.palette.primary.main, t.palette.primary.contrastText),
        ).toBeGreaterThanOrEqual(4.5);
        expect(
          contrast(t.palette.secondary.main, t.palette.secondary.contrastText),
        ).toBeGreaterThanOrEqual(4.5);
        expect(
          contrast(t.palette.text.primary, t.palette.background.default),
        ).toBeGreaterThanOrEqual(4.5);
        expect(
          contrast(t.palette.text.secondary, t.palette.background.paper),
        ).toBeGreaterThanOrEqual(4.5);
      }
  });

  it('applies accent and palette overrides on top of a brand', () => {
    const p = burtsonPalette({
      brand: 'enterprise',
      mode: 'light',
      palette: { border: '#cccccc' },
    });
    expect(p.primary).toBe('#066c78');
    expect(p.border).toBe('#cccccc');
    expect(burtsonPalette({ brand: 'bandit', mode: 'light', accent: '#2563eb' }).primary).not.toBe(
      '#126958',
    );
  });

  it('without a brand is unchanged', () => {
    const t = createBurtsonTheme('light');
    expect(t.palette.primary.main).toBe(light.primary);
    expect(t.shape.borderRadius).toBe(10);
    expect(t.typography.h1.fontFamily).toBe(t.typography.fontFamily);
    expect(t.typography.h1.fontWeight).toBe(700);
  });
});
