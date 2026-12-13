import { websiteConfig } from '@/config/website';
import type {
  MailProvider,
  MailProviderName,
  SendEmailResult,
  SendRawEmailParams,
  SendTemplateParams,
} from './types';
import { ResendProvider } from './provider/resend';
import { CloudflareProvider } from './provider/cloudflare';
import { logOperationalEvent } from '@/lib/observability';

let mailProvider: MailProvider | null = null;
let mailProviderSignature = '';

type ProviderFactory = () => MailProvider;

const providerRegistry: Record<MailProviderName, ProviderFactory> = {
  resend: () => new ResendProvider(),
  cloudflare: () => new CloudflareProvider(),
};

/**
 * Resolve the active provider name: MAIL_PROVIDER runtime setting (admin
 * panel / env) takes precedence, then websiteConfig.mail.provider.
 */
function resolveProviderName(): MailProviderName {
  const override = process.env.MAIL_PROVIDER;
  if (override === 'resend' || override === 'cloudflare') {
    return override;
  }
  const name = websiteConfig.mail?.provider;
  if (!name) throw new Error('mail.provider is required in websiteConfig.');
  return name as MailProviderName;
}

function createProvider(): MailProvider {
  const name = resolveProviderName();
  const factory = providerRegistry[name as MailProviderName];
  if (!factory) {
    throw new Error(`Unsupported mail provider: ${name}.`);
  }
  return factory();
}

/**
 * Signature of everything that affects provider construction, so a changed
 * API key or provider switch recreates the instance on next use.
 */
function providerSignature(): string {
  return [
    resolveProviderName(),
    process.env.RESEND_API_KEY ?? '',
    process.env.CLOUDFLARE_ACCOUNT_ID ?? '',
    process.env.CLOUDFLARE_API_TOKEN ?? '',
  ].join('|');
}

/**
 * Get the mail provider (lazy-initialized; rebuilt when the provider name or
 * its credentials change at runtime).
 */
export function getMailProvider(): MailProvider {
  const signature = providerSignature();
  if (!mailProvider || signature !== mailProviderSignature) {
    mailProvider = createProvider();
    mailProviderSignature = signature;
  }
  return mailProvider;
}

/**
 * Send email using the configured mail provider.
 * Returns { success, messageId?, error? } so callers can distinguish
 * "feature disabled" from "send failed" and access error details.
 */
export async function sendEmail(
  params: SendTemplateParams | SendRawEmailParams
): Promise<SendEmailResult> {
  // Local E2E must never contact an external mail provider.
  if (import.meta.env.DEV && import.meta.env.MODE === 'e2e') {
    return {
      success: /^e2e-.*@example\.test$/.test(params.to),
      error: 'Local test mail only',
    };
  }
  if (!websiteConfig.mail?.enable) {
    return { success: false, error: 'Mail feature is disabled' };
  }
  try {
    const provider = getMailProvider();
    const result =
      'template' in params
        ? await provider.sendTemplate(params)
        : await provider.sendRawEmail(params);
    if (!result.success) {
      logOperationalEvent.error('mail.send_failed');
    }
    return result;
  } catch (error) {
    logOperationalEvent.error('mail.unexpected_error');
    return { success: false, error };
  }
}
