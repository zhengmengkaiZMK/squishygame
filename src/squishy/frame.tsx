import {
  tr,
  languageLinks,
  pageUrl,
  languages,
  codes,
  language,
  languageTag,
  switchLanguage,
} from '@/squishy/language';
import {
  IconSparkles,
  IconBook2,
  IconMessageCircleHeart,
  IconWorld,
  IconDiamond,
  IconDeviceGamepad2,
  IconShoppingBag,
  IconUser,
  IconMenu2,
  IconX,
} from '@tabler/icons-react';
import { lazy, Suspense, useState, useEffect, type ReactNode } from 'react';
import { base } from './catalog';

const FeedbackDialog = lazy(() => import('./feedback-dialog'));
export function pageMeta(
  name: string,
  path?: string,
  description?: string,
  image = '/og/home.png',
  keyword?: string
) {
  const title = name + ' | Squishy';
  const ogImage = image.startsWith('/') ? base + image : image;
  const ogLocale = languageTag().replace('-', '_');
  return {
    meta: [
      { title },
      ...(keyword ? [{ name: 'keywords', content: keyword }] : []),
      ...(path
        ? [
            { name: 'description', content: description ?? name },
            { property: 'og:title', content: title },
            {
              property: 'og:description',
              content: description ?? name,
            },
            { property: 'og:type', content: 'website' },
            { property: 'og:site_name', content: 'Squishy' },
            { property: 'og:locale', content: ogLocale },
            {
              property: 'og:image',
              content: ogImage,
            },
            { property: 'og:url', content: base + pageUrl(path) },
            { name: 'twitter:card', content: 'summary_large_image' },
            { name: 'twitter:title', content: title },
            { name: 'twitter:description', content: description ?? name },
            { name: 'twitter:image', content: ogImage },
          ]
        : [{ name: 'robots', content: 'noindex,nofollow' }]),
    ],
    links: path ? languageLinks(path) : [],
  };
}
export function Header({
  children,
  active = '',
  onHelp,
  onMember,
}: {
  onHelp?: () => void;
  onMember?: () => void;
  children?: ReactNode;
  active?: string;
}) {
  const [account, setAccount] = useState<{ name: string; role?: string }>();
  const [feedback, showFeedback] = useState<'compose' | 'resume'>();
  const [open, toggle] = useState(false);
  useEffect(() => {
    const abort = new AbortController();
    fetch('/api/auth/get-session', { signal: abort.signal, cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        const user = (data as { user?: { name: string; role?: string } } | null)
          ?.user;
        setAccount(user);
        if (user) {
          onMember?.();
          if (location.hash === '#send-feedback') showFeedback('resume');
        }
      })
      .catch(() => {});
    return () => abort.abort();
  }, [onMember]);
  return (
    <header className="topbar">
      <div className="site-name">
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
      </div>
      <div className="main-links" data-open={open}>
        <a
          href={pageUrl('/')}
          aria-current={active === 'play' ? 'page' : undefined}
        >
          <IconDeviceGamepad2 />
          {tr('Play')}
        </a>
        <a
          className="studio-link"
          data-testid="studio-nav"
          href={pageUrl('/create')}
          aria-current={active === 'create' ? 'page' : undefined}
        >
          <IconSparkles />
          {tr('Create')}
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
        <button
          type="button"
          className="feedback-trigger"
          aria-haspopup="dialog"
          data-testid="feedback-open"
          title={tr('Feedback')}
          aria-label={tr('Feedback')}
          onClick={() => {
            toggle(false);
            showFeedback('compose');
          }}
        >
          <IconMessageCircleHeart aria-hidden="true" />
          <span>{tr('Feedback')}</span>
        </button>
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
      {feedback && (
        <Suspense fallback={null}>
          <FeedbackDialog
            member={!!account}
            resume={feedback === 'resume'}
            close={() => showFeedback(undefined)}
          />
        </Suspense>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-foot">
      <p className="site-contact">
        {tr('Contact us')} ·{' '}
        <a href="mailto:372509446@qq.com">372509446@qq.com</a> ·{' '}
        <a href="mailto:support@squishygame.org">support@squishygame.org</a>
      </p>
      <p className="site-legal-links">
        <a href={pageUrl('/terms')}>{tr('Terms of Service')}</a> ·{' '}
        <a href={pageUrl('/privacy')}>{tr('Privacy Policy')}</a>
      </p>
      <div className="site-foot-badges">
        <a
          href="https://www.pavelaunch.com/p/3299e1d1-8e37-495c-9d6d-968c5ee0ee1c"
          target="_blank"
          rel="noopener"
          aria-label="Squishy on PaveLaunch"
        >
          <img
            src="https://www.pavelaunch.com/api/embed?type=featured&theme=light"
            alt="On PaveLaunch"
            width="118"
            height="32"
            loading="lazy"
          />
        </a>
        <a
          href="https://theweekly.com/project/squishygame-VZmhfe88TLK0khyvJTU2Zw?utm_source=founder_badge&utm_medium=referral"
          target="_blank"
          rel="noopener"
          aria-label="Squishy on THE WEEKLY"
        >
          <img
            src="https://theweekly.com/badge.svg"
            alt="Discover us on THE WEEKLY"
            width="133"
            height="30"
            loading="lazy"
          />
        </a>
        <a
          href="https://saasearch.io/product/squishygame?utm_source=badge&utm_medium=referral&utm_campaign=verified_badge&ref=saasearch"
          target="_blank"
          rel="noopener"
          aria-label="Squishy verified on SaaSearch"
        >
          <img
            src="https://saasearch.io/api/badge/squishygame?theme=light&variant=verified"
            alt="Verified on SaaSearch"
            width="168"
            height="30"
            loading="lazy"
          />
        </a>
      </div>
    </footer>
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
      <SiteFooter />
    </main>
  );
}
