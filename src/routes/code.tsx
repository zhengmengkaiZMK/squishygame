import { tr, pageUrl } from '@/squishy/language';
import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { IconArrowRight } from '@tabler/icons-react';
import { Frame, pageMeta } from '@/squishy/frame';
import { base } from '@/squishy/catalog';
import { normalizeCode } from '@/squishy/calendar-code';

export const Route = createFileRoute('/code')({
  head: () => ({
    meta: [
      ...pageMeta(tr('Open a Squishy Advent')).meta,
      { name: 'referrer', content: 'same-origin' },
      {
        property: 'og:title',
        content: tr('You’re invited to a Squishy Advent!'),
      },
      {
        property: 'og:description',
        content: tr(
          'Pick a door and surprise a friend with a digital squishy and a private note.'
        ),
      },
      { property: 'og:image', content: base + '/toys/royal.webp' },
    ],
  }),
  component: OpenAdvent,
});

function OpenAdvent() {
  const [initialCode, setInitialCode] = useState('');
  const [pending, setPending] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    const code = new URLSearchParams(location.search).get('c');
    if (code) {
      setInitialCode(code.slice(0, 48));
      setPending(code);
    }
  }, []);
  useEffect(() => {
    if (!pending) return;
    const abort = new AbortController();
    const open = async () => {
      setError('');
      const code = normalizeCode(pending);
      if (!/^[0-9A-F]{12}$/.test(code)) {
        setError(tr('Enter all 12 characters of the calendar code.'));
        setPending('');
        return;
      }
      const response = await fetch('/api/advent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'resolve', code }),
        signal: abort.signal,
      });
      if (!response.ok && response.status !== 404) throw Error();
      const result = (await response.json()) as { id?: string };
      if (abort.signal.aborted) return;
      if (!result.id) {
        setError(
          tr(
            'No calendar found. Check the code with your friend and try again.'
          )
        );
        setPending('');
        return;
      }
      location.replace(pageUrl('/#advent=' + encodeURIComponent(result.id)));
    };
    void open().catch(() => {
      if (!abort.signal.aborted) {
        setError(tr('Could not reach the calendar. Please try again.'));
        setPending('');
      }
    });
    return () => abort.abort();
  }, [pending]);
  return (
    <Frame>
      <form
        className="panel code-entry"
        action={pageUrl('/code')}
        method="get"
        onSubmit={(e) => {
          e.preventDefault();
          setPending(String(new FormData(e.currentTarget).get('c') || ''));
        }}
      >
        <img alt="" src="/toys/chest-1.webp" />
        <h1>{tr('Open an Advent')}</h1>
        <p>
          {tr(
            'Enter the code your friend shared to find their calendar and send a digital squishy.'
          )}
        </p>
        <label htmlFor="friend-code">{tr('Calendar code')}</label>
        <input
          id="friend-code"
          name="c"
          defaultValue={initialCode}
          onChange={() => {
            setError('');
          }}
          maxLength={48}
          placeholder="AB12 CD34 EF56"
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          disabled={!!pending}
          required
        />
        {error && <p role="alert">{error}</p>}
        <button type="submit" className="primary" disabled={!!pending}>
          {pending ? tr('Opening…') : tr('Open calendar')}
          <IconArrowRight />
        </button>
        <a href={pageUrl('/')}>{tr('Back to Squishy')}</a>
      </form>
    </Frame>
  );
}
