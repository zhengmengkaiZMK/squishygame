import { ClientScript } from '@/components/shared/client-script';
import { clientEnv } from '@/env/client';

/**
 * Umami Analytics
 * https://umami.is
 */
export function UmamiAnalytics({
  websiteId: websiteIdProp,
  script: scriptProp,
}: {
  websiteId?: string;
  script?: string;
}) {
  if (!import.meta.env.PROD) return null;
  const websiteId = websiteIdProp || clientEnv.VITE_UMAMI_WEBSITE_ID;
  const script = scriptProp || clientEnv.VITE_UMAMI_SCRIPT;
  if (!websiteId || !script) return null;

  return <ClientScript src={script} async dataAttributes={{ websiteId }} />;
}
