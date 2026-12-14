import { usePublicSettings } from '@/hooks/use-public-settings';
import { GoogleAnalytics } from './google-analytics';
import { PlausibleAnalytics } from './plausible-analytics';
import { UmamiAnalytics } from './umami-analytics';

/**
 * Renders optional client-side analytics in production. The root head owns Clarity.
 *
 * Analytics IDs resolve at runtime: admin-managed site settings take
 * precedence over build-time env values, so changing an ID in the admin
 * panel takes effect without a rebuild.
 */
export function Analytics() {
  if (!import.meta.env.PROD) return null;

  const { data } = usePublicSettings();
  if (!data) return null;

  return (
    <>
      <GoogleAnalytics gaId={data.VITE_GOOGLE_ANALYTICS_ID} />
      <UmamiAnalytics
        websiteId={data.VITE_UMAMI_WEBSITE_ID}
        script={data.VITE_UMAMI_SCRIPT}
      />
      <PlausibleAnalytics script={data.VITE_PLAUSIBLE_SCRIPT} />
    </>
  );
}
