import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { adminApiMiddleware } from '@/middlewares/admin-middleware';
import { resolveSetting, saveSettings } from '@/settings';

/**
 * Admin-facing payment channel settings (default checkout channel and Waffo
 * product IDs). The RSA private key is write-only: reads return a boolean so
 * the secret never round-trips through the client.
 */

const productId = z
  .string()
  .trim()
  .max(120)
  .regex(/^[\w.-]*$/);

const inputSchema = z.object({
  provider: z.enum(['', 'waffo', 'stripe']),
  waffoMerchantId: z
    .string()
    .trim()
    .max(120)
    .regex(/^[\w.-]*$/),
  // Empty string means "keep the stored key" — saveSettings would delete it.
  waffoPrivateKey: z.string().trim().max(8000),
  // Accept sandbox webhook events while testing with test credentials.
  waffoDebug: z.enum(['', 'true']),
  products: z.object({
    pass: productId,
    pack5: productId,
    pack12: productId,
    pack30: productId,
    giftClassic: productId,
    giftRare: productId,
    studio: productId,
  }),
});

export const getPaymentSettings = createServerFn({ method: 'GET' })
  .middleware([adminApiMiddleware])
  .handler(async () => ({
    provider: await resolveSetting('PAYMENT_PROVIDER'),
    waffoMerchantId: await resolveSetting('WAFFO_MERCHANT_ID'),
    hasWaffoPrivateKey: !!(await resolveSetting('WAFFO_PRIVATE_KEY')),
    waffoDebug: (await resolveSetting('WAFFO_DEBUG')) === 'true',
    products: {
      pass: await resolveSetting('WAFFO_PRODUCT_PASS'),
      pack5: await resolveSetting('WAFFO_PRODUCT_PACK_5'),
      pack12: await resolveSetting('WAFFO_PRODUCT_PACK_12'),
      pack30: await resolveSetting('WAFFO_PRODUCT_PACK_30'),
      giftClassic: await resolveSetting('WAFFO_PRODUCT_GIFT_CLASSIC'),
      giftRare: await resolveSetting('WAFFO_PRODUCT_GIFT_RARE'),
      studio: await resolveSetting('WAFFO_PRODUCT_STUDIO'),
    },
  }));

export const updatePaymentSettings = createServerFn({ method: 'POST' })
  .middleware([adminApiMiddleware])
  .validator(inputSchema)
  .handler(async ({ data }) => {
    const values: Record<string, string> = {
      PAYMENT_PROVIDER: data.provider,
      WAFFO_MERCHANT_ID: data.waffoMerchantId,
      WAFFO_DEBUG: data.waffoDebug,
      WAFFO_PRODUCT_PASS: data.products.pass,
      WAFFO_PRODUCT_PACK_5: data.products.pack5,
      WAFFO_PRODUCT_PACK_12: data.products.pack12,
      WAFFO_PRODUCT_PACK_30: data.products.pack30,
      WAFFO_PRODUCT_GIFT_CLASSIC: data.products.giftClassic,
      WAFFO_PRODUCT_GIFT_RARE: data.products.giftRare,
      WAFFO_PRODUCT_STUDIO: data.products.studio,
    };
    if (data.waffoPrivateKey !== '') {
      values.WAFFO_PRIVATE_KEY = data.waffoPrivateKey;
    }
    await saveSettings(values);
    return true;
  });
