import { m } from '@/locale/paraglide/messages';
import { getFooterLinks } from '@/config/footer-config';
import { getSocialLinks } from '@/config/social-config';
import {
  useSiteBranding,
  usePublicSettings,
} from '@/hooks/use-public-settings';
import { parseJsonSetting } from '@/lib/json-utils';
import { isLinkActive } from '@/lib/urls';
import { cn } from '@/lib/utils';
import type { MenuItemConfig } from '@/types';
import Container from '@/components/layout/container';
import { Logo } from '@/components/shared/logo';
import BuiltWithButton from '@/components/shared/built-with-button';
import { Link, useLocation } from '@tanstack/react-router';
import { getContentHref } from '@/lib/content-links';
import { getLocale } from '@/lib/locale';
import { getPathWithLocale } from '@/lib/urls';
import { Routes } from '@/lib/routes';
import {
  IconBrandBluesky,
  IconBrandDiscordFilled,
  IconBrandFacebook,
  IconBrandGithubFilled,
  IconBrandInstagram,
  IconBrandLinkedin,
  IconBrandMastodon,
  IconBrandTelegram,
  IconBrandTiktokFilled,
  IconBrandXFilled,
  IconBrandYoutubeFilled,
  IconMailFilled,
} from '@tabler/icons-react';

/** Icon names accepted in SOCIAL_LINKS_JSON. */
const SOCIAL_ICON_MAP: Record<string, MenuItemConfig['icon']> = {
  github: IconBrandGithubFilled,
  discord: IconBrandDiscordFilled,
  twitter: IconBrandXFilled,
  x: IconBrandXFilled,
  youtube: IconBrandYoutubeFilled,
  linkedin: IconBrandLinkedin,
  facebook: IconBrandFacebook,
  instagram: IconBrandInstagram,
  tiktok: IconBrandTiktokFilled,
  telegram: IconBrandTelegram,
  bluesky: IconBrandBluesky,
  mastodon: IconBrandMastodon,
  email: IconMailFilled,
  mail: IconMailFilled,
};

interface RuntimeSocialLink {
  icon?: string;
  title: string;
  href: string;
}

interface RuntimeFooterSection {
  title: string;
  items: Array<{ title: string; href: string; external?: boolean }>;
}

const legalPaths = new Set<string>([
  Routes.CookiePolicy,
  Routes.PrivacyPolicy,
  Routes.TermsOfService,
]);
export function Footer({ className }: React.HTMLAttributes<HTMLElement>) {
  const pathname = useLocation().pathname;
  const locale = getLocale();
  const { siteName } = useSiteBranding();
  const { data: publicSettings } = usePublicSettings();

  // Runtime overrides (admin panel) fall back to static config.
  const staticFooterLinks = getFooterLinks();
  const runtimeFooterLinks = parseJsonSetting<RuntimeFooterSection[] | null>(
    publicSettings?.FOOTER_LINKS_JSON,
    null
  );
  const footerLinks: MenuItemConfig[] =
    runtimeFooterLinks && runtimeFooterLinks.length > 0
      ? (runtimeFooterLinks as MenuItemConfig[])
      : staticFooterLinks;

  const staticSocialLinks = getSocialLinks();
  const runtimeSocialLinks = parseJsonSetting<RuntimeSocialLink[] | null>(
    publicSettings?.SOCIAL_LINKS_JSON,
    null
  );
  const socialLinks: MenuItemConfig[] =
    runtimeSocialLinks && runtimeSocialLinks.length > 0
      ? runtimeSocialLinks.map((link) => ({
          title: link.title,
          href: link.href,
          icon: link.icon
            ? SOCIAL_ICON_MAP[link.icon.toLowerCase()]
            : undefined,
          external: true,
        }))
      : staticSocialLinks;
  return (
    <footer className={cn('border-t', className)}>
      <Container className="px-4">
        <div className="grid grid-cols-2 gap-8 py-16 md:grid-cols-6">
          <div className="col-span-full flex flex-col items-start md:col-span-2">
            <div className="flex items-center space-x-2">
              <Logo />
              <span className="text-xl font-semibold">{siteName}</span>
            </div>
            <p className="text-muted-foreground text-base py-2 md:pr-12">
              {m.footer_tagline()}
            </p>
            <nav
              aria-label={m.common_social_links()}
              className="flex items-center gap-4 pt-6"
            >
              {socialLinks?.map((link) => {
                const Icon = link.icon;
                return (
                  <a
                    key={link.title}
                    href={link.href ?? '#'}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={link.title}
                    className="inline-flex size-8 items-center justify-center rounded-full border border-border hover:bg-primary/10 hover:text-primary hover:border-primary/30 transition-all duration-200"
                  >
                    {Icon ? <Icon className="size-4" /> : null}
                  </a>
                );
              })}
            </nav>
          </div>

          {footerLinks?.map((section) => (
            <div
              key={section.title}
              className="col-span-1 md:col-span-1 flex flex-col items-start"
            >
              <span className="text-sm font-semibold uppercase">
                {section.title}
              </span>
              <ul className="mt-4 list-inside space-y-3">
                {section.items?.map((item) => {
                  if (!item.href) return null;
                  const canonicalHref = legalPaths.has(item.href)
                    ? getContentHref(item.href, locale)
                    : null;
                  const fallbackHref =
                    canonicalHref &&
                    canonicalHref !== getPathWithLocale(item.href, locale)
                      ? canonicalHref
                      : null;
                  const linkClassName =
                    'text-sm text-muted-foreground transition-colors duration-150 hover:text-primary focus-visible:text-primary data-[active=true]:font-semibold data-[active=true]:text-primary';
                  return (
                    <li key={item.title}>
                      {item.external ? (
                        <a
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={linkClassName}
                        >
                          {item.title}
                        </a>
                      ) : fallbackHref ? (
                        <a href={fallbackHref} className={linkClassName}>
                          {item.title}
                        </a>
                      ) : (
                        <Link
                          to={item.href}
                          data-active={
                            item.href.includes('#')
                              ? undefined
                              : isLinkActive(item.href, pathname)
                                ? 'true'
                                : undefined
                          }
                          className={linkClassName}
                        >
                          {item.title}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </Container>

      <div className="border-t py-8">
        <Container className="px-4 flex flex-col items-center justify-between gap-4 sm:flex-row">
          <span className="text-muted-foreground text-sm">
            &copy; {new Date().getFullYear()} {siteName}.{' '}
            {m.footer_rights_reserved()}
          </span>
          <BuiltWithButton />
        </Container>
      </div>
    </footer>
  );
}
