import { websiteConfig } from '@/config/website';
import { useSiteBranding } from '@/hooks/use-public-settings';
import { cn } from '@/lib/utils';

export function Logo({ className }: { className?: string }) {
  const { siteName, logoUrl } = useSiteBranding();
  const logoLight =
    logoUrl ?? websiteConfig.metadata?.images?.logoLight ?? '/logo.png';
  const logoDark =
    logoUrl ?? websiteConfig.metadata?.images?.logoDark ?? logoLight;

  return (
    <>
      <img
        src={logoLight}
        alt={`${siteName} logo`}
        className={cn('size-8 rounded-md dark:hidden', className)}
        width={32}
        height={32}
        decoding="async"
      />
      <img
        src={logoDark}
        alt={`${siteName} logo`}
        className={cn('size-8 rounded-md hidden dark:block', className)}
        width={32}
        height={32}
        decoding="async"
      />
    </>
  );
}
