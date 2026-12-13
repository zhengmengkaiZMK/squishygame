import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { adminApiMiddleware } from '@/middlewares/admin-middleware';
import {
  getPublicSettings,
  resolveAllSettings,
  saveSettings,
} from '@/settings';
import { SETTING_DEFINITIONS } from '@/settings/keys';

const updateSettingsInputSchema = z.object({
  values: z.record(z.string(), z.string()),
});

/**
 * Admin: fetch all managed settings with their effective values
 * (DB override ?? env ?? '').
 */
export const getSiteSettings = createServerFn({ method: 'GET' })
  .middleware([adminApiMiddleware])
  .handler(async () => {
    const values = await resolveAllSettings();
    return {
      values,
      definitions: SETTING_DEFINITIONS,
    };
  });

/**
 * Admin: persist a batch of setting overrides. Keys are validated against
 * the managed registry; unknown keys are ignored.
 */
export const updateSiteSettings = createServerFn({ method: 'POST' })
  .middleware([adminApiMiddleware])
  .validator(updateSettingsInputSchema)
  .handler(async ({ data }) => {
    await saveSettings(data.values);
    const values = await resolveAllSettings();
    return { success: true, values };
  });

/**
 * Public: whitelisted non-secret settings for client-side scripts
 * (analytics IDs, Crisp website ID).
 */
export const getPublicSiteSettings = createServerFn({ method: 'GET' }).handler(
  async () => {
    return getPublicSettings();
  }
);
