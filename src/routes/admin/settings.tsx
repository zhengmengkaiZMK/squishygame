import { tr } from '@/squishy/language';
import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { getIntros, updateIntros } from '@/api/club';
import {
  getPaymentSettings,
  updatePaymentSettings,
} from '@/api/payment-settings';
export const Route = createFileRoute('/admin/settings')({
  loader: () => getIntros(),
  component: Settings,
});
function Settings() {
  const initial = Route.useLoaderData();
  const [busy, setBusy] = useState(false);
  return (
    <>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          setBusy(true);
          try {
            const result = await updateIntros({
              data: {
                blog: String(form.get('blog')),
                shop: String(form.get('shop')),
              },
            });
            if (result !== true) throw Error();
            toast.success(tr('Settings saved'));
          } catch {
            toast.error(tr('Could not save settings.'));
          } finally {
            setBusy(false);
          }
        }}
      >
        <h2>{tr('Site settings')}</h2>
        <label>
          {tr('Shop introduction')}
          <input
            name="shop"
            defaultValue={initial.shop}
            maxLength={160}
            placeholder={tr('Use the default shop introduction')}
          />
        </label>
        <label>
          {tr('Blog introduction')}
          <input
            name="blog"
            defaultValue={initial.blog}
            maxLength={160}
            placeholder={tr('Use the default blog introduction')}
          />
        </label>
        <div className="admin-tools">
          <span>{tr('Leave a field blank to restore the default.')}</span>
          <button type="submit" disabled={busy} className="primary">
            {tr('Save settings')}
          </button>
        </div>
      </form>
      <PaymentSettings />
    </>
  );
}

const PRODUCTS = [
  { key: 'pass', label: 'Squishy Pass · $4.99' },
  { key: 'pack5', label: '5-draw pack · $9.90' },
  { key: 'pack12', label: '12-draw pack · $19.90' },
  { key: 'pack30', label: '30-draw pack · $39.90' },
  { key: 'giftClassic', label: 'Classic gift · $1.99' },
  { key: 'giftRare', label: 'Rare gift · $9.90' },
  { key: 'studio', label: 'Studio 3 creations · $9.90' },
] as const;

function PaymentSettings() {
  const [initial, setInitial] = useState<Awaited<
    ReturnType<typeof getPaymentSettings>
  > | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    getPaymentSettings()
      .then(setInitial)
      .catch(() => {});
  }, []);
  if (!initial) return null;
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        setBusy(true);
        try {
          const result = await updatePaymentSettings({
            data: {
              provider: String(form.get('provider') || '') as
                | ''
                | 'waffo'
                | 'stripe',
              waffoMerchantId: String(form.get('waffoMerchantId')),
              waffoPrivateKey: String(form.get('waffoPrivateKey')),
              waffoDebug: String(form.get('waffoDebug') || '') as
                | ''
                | 'true',
              products: Object.fromEntries(
                PRODUCTS.map((p) => [
                  p.key,
                  String(form.get('product-' + p.key)),
                ])
              ) as Record<(typeof PRODUCTS)[number]['key'], string>,
            },
          });
          if (result !== true) throw Error();
          toast.success(tr('Settings saved'));
          setInitial(await getPaymentSettings());
        } catch {
          toast.error(tr('Could not save settings.'));
        } finally {
          setBusy(false);
        }
      }}
    >
      <h2>{tr('Payment channels')}</h2>
      <p className="muted">
        {tr(
          'Checkout runs on the default channel below (Waffo first). Waffo product IDs come from the Waffo Pancake dashboard; prices must match exactly.'
        )}
      </p>
      <label>
        {tr('Default payment channel')}
        <select name="provider" defaultValue={initial.provider}>
          <option value="">{tr('Default (Waffo first)')}</option>
          <option value="waffo">Waffo</option>
          <option value="stripe">Stripe</option>
        </select>
      </label>
      <label>
        {tr('Waffo merchant ID')}
        <input
          name="waffoMerchantId"
          defaultValue={initial.waffoMerchantId}
          maxLength={120}
          placeholder="MER_..."
        />
      </label>
      <label>
        {tr('Waffo RSA private key')}
        <input
          name="waffoPrivateKey"
          type="password"
          maxLength={8000}
          autoComplete="new-password"
          placeholder={
            initial.hasWaffoPrivateKey
              ? tr('Saved — leave blank to keep it')
              : tr('Not set')
          }
        />
      </label>
      <label>
        {tr('Waffo debug mode')}
        <select name="waffoDebug" defaultValue={initial.waffoDebug ? 'true' : ''}>
          <option value="">{tr('Off')}</option>
          <option value="true">{tr('On (accept sandbox callbacks)')}</option>
        </select>
      </label>
      {PRODUCTS.map((p) => (
        <label key={p.key}>
          {tr('Waffo product ID') + ' · ' + p.label}
          <input
            name={'product-' + p.key}
            defaultValue={initial.products[p.key]}
            maxLength={120}
            placeholder="PROD_..."
          />
        </label>
      ))}
      <div className="admin-tools">
        <span>{tr('Leave a field blank to restore the default.')}</span>
        <button type="submit" disabled={busy} className="primary">
          {tr('Save settings')}
        </button>
      </div>
    </form>
  );
}
