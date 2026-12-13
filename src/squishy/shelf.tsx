import { tr, pageUrl } from '@/squishy/language';
import {
  IconArrowUpRight,
  IconHeart,
  IconHeartFilled,
} from '@tabler/icons-react';
import { useState } from 'react';
import { products } from './products';
import { setSaved } from '@/api/club';

export function Shelf({
  initial,
  onlySaved = false,
}: {
  initial: string[] | null;
  onlySaved?: boolean;
}) {
  const [saved, save] = useState(initial ?? []);
  const [busy, lock] = useState('');
  const [error, setError] = useState('');
  const [category, filter] = useState('All toys');
  const list = products.filter((p) =>
    onlySaved
      ? saved.includes(p.id)
      : category === 'All toys' || category === p.category
  );
  async function heart(product: (typeof products)[number]['id']) {
    if (!initial) {
      location.assign(pageUrl('/auth/login?next=shop'));
      return;
    }
    if (busy) return;
    lock(product);
    setError('');
    const add = !saved.includes(product);
    try {
      const ok = await setSaved({ data: { product, saved: add } });
      if (ok !== true) throw Error();
      save(add ? [...saved, product] : saved.filter((p) => p !== product));
    } catch {
      setError(tr('Could not save your change. Check that you’re logged in.'));
    } finally {
      lock('');
    }
  }
  return (
    <>
      {!onlySaved && (
        <div className="pills">
          {['All toys', ...new Set(products.map((p) => p.category))].map(
            (c) => (
              <button
                type="button"
                key={c}
                aria-pressed={category === c}
                onClick={() => filter(c)}
              >
                {tr(c)}
              </button>
            )
          )}
        </div>
      )}
      {error && <p role="alert">{error}</p>}
      {list.length === 0 ? (
        <div className="panel empty">
          <IconHeart size={38} />
          <h2>{tr('Save your favorites')}</h2>
          <p>{tr('Tap the heart on a toy to keep it here.')}</p>
          <a href={pageUrl('/shop')} className="primary">
            {tr('Explore the shop')}
          </a>
        </div>
      ) : (
        <div className="product-grid">
          {list.map((p, i) => {
            const liked = saved.includes(p.id);
            return (
              <article key={p.id} className="product">
                <a
                  href={p.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={
                    tr('Buy') +
                    ' ' +
                    tr(p.name) +
                    ' · ' +
                    p.shop +
                    ' ' +
                    tr('(opens in a new tab)')
                  }
                >
                  <img
                    src={'/shop/' + p.id + '.webp'}
                    alt={tr('{0} Squishy', tr(p.name))}
                    width="620"
                    height="620"
                    loading={i < 4 ? 'eager' : 'lazy'}
                  />
                  <h2>{tr(p.name)}</h2>
                  <div className="product-bottom">
                    <span>{p.shop}</span>
                    <strong>
                      {tr('Shop')} <IconArrowUpRight size={18} />
                    </strong>
                  </div>
                </a>
                <button
                  type="button"
                  className="heart-button"
                  aria-label={tr('Save') + ' ' + tr(p.name)}
                  aria-pressed={liked}
                  disabled={busy === p.id}
                  onClick={() => heart(p.id)}
                >
                  {liked ? <IconHeartFilled /> : <IconHeart />}
                </button>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
