import { tr } from '@/squishy/language';
import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { toast } from 'sonner';
import { getIntros, updateIntros } from '@/api/club';
export const Route = createFileRoute('/admin/settings')({
  loader: () => getIntros(),
  component: Settings,
});
function Settings() {
  const initial = Route.useLoaderData();
  const [busy, setBusy] = useState(false);
  return (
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
  );
}
