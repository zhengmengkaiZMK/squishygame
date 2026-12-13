import { useQuery } from '@tanstack/react-query';
import { getPublicSiteSettings } from '@/api/settings';
import { websiteConfig } from '@/config/website';

/**
 * Fetch admin-managed public settings (analytics IDs, Crisp website ID).
 * These are non-secret identifiers that already ship in the page bundle.
 */
export function usePublicSettings() {
  return useQuery({
    queryKey: ['public-settings'],
    queryFn: () => getPublicSiteSettings(),
    staleTime: 5 * 60 * 1000,
  });
}

/**
 * Site branding (name + logo) with runtime override support:
 * admin site settings take precedence over websiteConfig defaults.
 */
export function useSiteBranding(): {
  siteName: string;
  logoUrl: string | null;
} {
  const { data } = usePublicSettings();
  const siteName =
    data?.SITE_NAME?.trim() || websiteConfig.metadata?.name || 'App';
  const logoUrl = data?.SITE_LOGO_URL?.trim() || null;
  return { siteName, logoUrl };
}
