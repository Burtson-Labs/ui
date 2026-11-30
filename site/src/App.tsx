import BurtsonLabsVial from '@burtson-labs/icons/react/burtson-labs-vial';
import ExternalLink from '@burtson-labs/icons/react/external-link';
import Menu from '@burtson-labs/icons/react/menu';
import * as React from 'react';

import {
  Button,
  cn,
  ThemeToggle,
  ScrollArea,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
  TooltipProvider,
} from '@burtson-labs/ui';

import { AccentPicker } from './accent';
import { AiAgents } from './agents';
import { BrandThemes } from './brand-themes';
import { DesignLanguage } from './design-language';
import { components } from './docs';
import { ComponentPage, Home, Installation, Mui, NotFound, Primitives, Theming } from './pages';
import { ChatRecipe } from './recipes/chat';
import { Link, usePath } from './router';
import { DocsSearch } from './search';

// The state matrix is a harness for the visual pass and the Playwright smoke,
// not a docs page: no chrome, not in the nav, not in the sitemap.
const Matrix = React.lazy(() => import('./matrix').then((m) => ({ default: m.Matrix })));

const guides = [
  { href: '/docs/installation', title: 'Installation' },
  { href: '/docs/ai-agents', title: 'Use with AI agents' },
  { href: '/docs/theming', title: 'Theming' },
  { href: '/docs/brand-themes', title: 'Brand themes' },
  { href: '/docs/design-language', title: 'Design language' },
  { href: '/docs/mui', title: 'Using with MUI' },
  { href: '/docs/primitives', title: 'Primitives' },
];

const recipes = [{ href: '/docs/recipes/chat', title: 'Build a chat app' }];

function Nav({ path, onNavigate }: { path: string; onNavigate?: () => void }) {
  const item = (href: string, title: string) => (
    <Link
      key={href}
      href={href}
      onClick={onNavigate}
      aria-current={path === href ? 'page' : undefined}
      className={cn(
        'flex min-h-11 items-center rounded-md px-2 py-1.5 text-sm lg:min-h-0 text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground',
        path === href && 'bg-accent font-medium text-accent-foreground',
      )}
    >
      {title}
    </Link>
  );
  return (
    <nav className="grid gap-6 text-sm" aria-label="Docs">
      <div className="grid gap-0.5">
        <p className="mb-1 px-2 text-xs font-semibold tracking-wide text-foreground uppercase">
          Getting started
        </p>
        {guides.map((g) => item(g.href, g.title))}
      </div>
      <div className="grid gap-0.5">
        <p className="mb-1 px-2 text-xs font-semibold tracking-wide text-foreground uppercase">
          Recipes
        </p>
        {recipes.map((g) => item(g.href, g.title))}
      </div>
      <div className="grid gap-0.5">
        <p className="mb-1 px-2 text-xs font-semibold tracking-wide text-foreground uppercase">
          Components
        </p>
        {components.map((c) => item(`/docs/components/${c.name}`, c.title))}
      </div>
    </nav>
  );
}

function route(path: string) {
  const clean = path.replace(/\/+$/, '') || '/';
  if (clean === '/') return <Home />;
  if (clean === '/docs' || clean === '/docs/installation') return <Installation />;
  if (clean === '/docs/ai-agents') return <AiAgents />;
  if (clean === '/docs/design-language') return <DesignLanguage />;
  if (clean === '/docs/theming') return <Theming />;
  if (clean === '/docs/brand-themes') return <BrandThemes />;
  if (clean === '/docs/mui') return <Mui />;
  if (clean === '/docs/primitives') return <Primitives />;
  if (clean === '/docs/recipes/chat') return <ChatRecipe />;
  const m = /^\/docs\/components\/([a-z-]+)$/.exec(clean);
  const doc = m && components.find((c) => c.name === m[1]);
  return doc ? <ComponentPage key={doc.name} doc={doc} /> : <NotFound />;
}

export function App() {
  const path = usePath();
  const [menuOpen, setMenuOpen] = React.useState(false);
  const previousPath = React.useRef(path);
  const isHome = path === '/';
  const isMatrix = path.replace(/\/+$/, '') === '/matrix';

  React.useEffect(() => {
    const doc = components.find((c) => path.endsWith(`/components/${c.name}`));
    document.title = doc
      ? `${doc.title} · Burtson UI`
      : path.startsWith('/docs/brand-themes')
        ? 'Brand themes · Burtson UI'
        : path.startsWith('/docs/design-language')
          ? 'Design language · Burtson UI'
          : path.startsWith('/docs/recipes/chat')
            ? 'Build a chat app · Burtson UI'
            : path.startsWith('/docs/ai-agents')
              ? 'Use with AI agents · Burtson UI'
              : 'Burtson UI';
    if (previousPath.current !== path) {
      document.getElementById('main')?.focus({ preventScroll: true });
      previousPath.current = path;
    }
  }, [path]);

  if (isMatrix)
    return (
      <TooltipProvider>
        <React.Suspense fallback={null}>
          <Matrix />
        </React.Suspense>
      </TooltipProvider>
    );

  return (
    <TooltipProvider>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-background focus:px-3 focus:py-2"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                className="lg:hidden"
                aria-label="Open navigation"
              >
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 p-0">
              <SheetTitle className="border-b px-4 py-4">Burtson UI</SheetTitle>
              <SheetDescription className="sr-only">
                Browse guides and all components.
              </SheetDescription>
              <ScrollArea className="h-[calc(100dvh-4rem)] px-2 pb-6">
                <Nav path={path} onNavigate={() => setMenuOpen(false)} />
                <nav
                  aria-label="Burtson packages"
                  className="mt-6 grid gap-2 border-t pt-4 text-sm"
                >
                  <a className="rounded-md px-2 py-3" href="https://icons.burtson.ai">
                    Icons ↗
                  </a>
                  <a className="rounded-md px-2 py-3" href="https://burtson.ai">
                    Burtson Labs ↗
                  </a>
                </nav>
              </ScrollArea>
            </SheetContent>
          </Sheet>
          <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
            <BurtsonLabsVial className="size-5" aria-hidden />
            Burtson UI
          </Link>
          <nav
            aria-label="Burtson packages"
            className="ml-4 hidden items-center gap-5 text-sm text-muted-foreground md:flex"
          >
            <Link href="/docs/installation" className="hover:text-foreground">
              Docs
            </Link>
            <Link
              href="/docs/components/button"
              aria-current={isHome || path.includes('/components/') ? 'page' : undefined}
              className="font-medium text-foreground hover:text-foreground"
            >
              Components
            </Link>
            <a
              href="https://icons.burtson.ai"
              className="inline-flex items-center gap-1 hover:text-foreground"
            >
              Icons <ExternalLink className="size-3" aria-hidden />
            </a>
            <a href="https://burtson.ai" className="hover:text-foreground">
              Burtson Labs
            </a>
          </nav>
          <div className="ml-auto flex items-center gap-1">
            <DocsSearch />
            <Button variant="ghost" size="sm" className="hidden sm:inline-flex" asChild>
              <a href="https://github.com/Burtson-Labs/ui" target="_blank" rel="noreferrer">
                GitHub
              </a>
            </Button>
            <AccentPicker />
            <ThemeToggle />
          </div>
        </div>
      </header>
      <div className="mx-auto flex max-w-7xl gap-10 px-4 sm:px-6">
        {!isHome && (
          <aside className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-56 shrink-0 lg:block">
            <ScrollArea className="h-full py-8 pr-2">
              <Nav path={path} />
            </ScrollArea>
          </aside>
        )}
        <main
          id="main"
          tabIndex={-1}
          className={cn('min-w-0 flex-1', !isHome && 'max-w-3xl py-10')}
        >
          {route(path)}
        </main>
      </div>
      <footer className="border-t py-8 text-center text-sm text-muted-foreground">
        Burtson UI is MIT licensed · Built by{' '}
        <a href="https://burtson.ai" className="text-foreground hover:underline">
          Burtson Labs
        </a>{' '}
        · Inspired by{' '}
        <a href="https://ui.shadcn.com" className="text-foreground hover:underline">
          shadcn/ui
        </a>
        <p className="mt-2 text-xs">A Mark Burtson production.</p>
      </footer>
    </TooltipProvider>
  );
}
