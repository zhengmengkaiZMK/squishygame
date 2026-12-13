import {
  tr,
  languageLinks,
  pageUrl,
  languages,
  codes,
  language,
  switchLanguage,
} from '@/squishy/language';
import {
  IconBook2,
  IconWorld,
  IconDiamond,
  IconDeviceGamepad2,
  IconShoppingBag,
  IconUser,
  IconMenu2,
  IconX,
} from '@tabler/icons-react';
import { useState, useEffect, type ReactNode } from 'react';
import { base } from './catalog';

export function pageMeta(
  name: string,
  path?: string,
  description?: string,
  image = '/toys/dumpling.webp'
) {
  const title = name + ' | Squishy';
  return {
    meta: [
      { title },
      ...(path
        ? [
            { name: 'description', content: description ?? name },
            { property: 'og:title', content: title },
            {
              property: 'og:image',
              content: image.startsWith('/') ? base + image : image,
            },
            { property: 'og:url', content: base + pageUrl(path) },
          ]
        : [{ name: 'robots', content: 'noindex,nofollow' }]),
    ],
    links: path ? languageLinks(path) : [],
  };
}
export function Header({
  children,
  home = false,
  active = '',
  onHelp,
  onMember,
}: {
  onHelp?: () => void;
  onMember?: () => void;
  children?: ReactNode;
  home?: boolean;
  active?: string;
}) {
  const [account, setAccount] = useState<{ name: string; role?: string }>();
  const [open, toggle] = useState(false);
  useEffect(() => {
    const abort = new AbortController();
    fetch('/api/auth/get-session', { signal: abort.signal, cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        const user = (data as { user?: { name: string; role?: string } } | null)
          ?.user;
        setAccount(user);
        if (user) onMember?.();
      })
      .catch(() => {});
    return () => abort.abort();
  }, [onMember]);
  const Brand = home ? 'h1' : 'div';
  return (
    <header className="topbar">
      <Brand className="site-name">
        <a className="brand" href={pageUrl('/')}>
          {[...'Squishy'].map((letter, i) => (
            <span
              key={letter}
              style={{ rotate: [-10, -4, 3, -4, 6, -2, 9][i] + 'deg' }}
            >
              {letter}
            </span>
          ))}
        </a>
      </Brand>
      <div className="main-links" data-open={open}>
        <a
          href={pageUrl('/')}
          aria-current={active === 'play' ? 'page' : undefined}
        >
          <IconDeviceGamepad2 />
          {tr('Play')}
        </a>
        <a href={pageUrl('/#rarity')} onClick={() => toggle(false)}>
          <IconDiamond />
          {tr('Rarity guide')}
        </a>
        <a
          href={pageUrl('/shop')}
          aria-current={active === 'shop' ? 'page' : undefined}
        >
          <IconShoppingBag />
          {tr('Shop')}
        </a>
        <a
          href={pageUrl('/blog')}
          aria-current={active === 'blog' ? 'page' : undefined}
        >
          <IconBook2 />
          {tr('Blog')}
        </a>
        {onHelp && (
          <button
            className="mobile-help"
            type="button"
            onClick={() => {
              toggle(false);
              onHelp();
            }}
          >
            {tr('How to play')}
          </button>
        )}
        {account?.role === 'admin' && (
          <a href={pageUrl('/admin')}>{tr('Admin')}</a>
        )}
      </div>
      <nav>
        {children}
        <label className="language-picker">
          <IconWorld aria-hidden="true" />
          <span>{languages[language()].short}</span>
          <select
            aria-label={tr('Language')}
            title={tr('Language')}
            value={language()}
            onChange={(e) => switchLanguage(e.currentTarget.value)}
          >
            {codes.map((code) => (
              <option key={code} value={code} lang={code}>
                {languages[code].name}
              </option>
            ))}
          </select>
        </label>
        <a
          className="account-link"
          href={pageUrl(account ? '/dashboard' : '/auth/login')}
          aria-label={account ? tr('My account') : tr('Log in')}
        >
          <IconUser />
          <span>{account ? tr('My account') : tr('Log in')}</span>
        </a>
        <button
          type="button"
          className="menu-toggle circle"
          aria-expanded={open}
          aria-label={tr('Menu')}
          onClick={() => toggle(!open)}
        >
          {open ? <IconX /> : <IconMenu2 />}
        </button>
      </nav>
    </header>
  );
}

export function Frame({
  children,
  active,
  title,
  intro,
}: {
  children: ReactNode;
  active?: string;
  title?: string;
  intro?: string;
}) {
  return (
    <main className="inside">
      <div className="backdrop" aria-hidden="true">
        <div className="sky">
          <div className="cloud left" />
          <div className="cloud right" />
        </div>
      </div>
      <Header active={active} />
      <div className="wrap">
        {title && (
          <div className="page-intro">
            <h1 className="toy-name">
              <i />
              {title}
              <i />
            </h1>
            {intro && <p>{intro}</p>}
          </div>
        )}
        {children}
      </div>
    </main>
  );
}
