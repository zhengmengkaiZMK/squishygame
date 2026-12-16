import { tr, pageUrl } from '@/squishy/language';
import { useEffect, useState } from 'react';
import { authClient } from '@/auth/client';
import { StudioShelf } from './studio-shelf';
import { FeedbackList } from './feedback-list';
import { Frame } from './frame';
import { PassAccount } from './pass';
import { Shelf } from './shelf';
import { drawRequest, type Wallet } from './draw';
import { ranked, rankOf } from './rarity';
import { toys, rares } from './catalog';
import type { membership } from '@/api/club';

type Member = NonNullable<Awaited<ReturnType<typeof membership>>>;
function Collection() {
  const [state, setState] = useState<Wallet>();
  const [error, setError] = useState(false);
  const [key, reload] = useState(0);
  useEffect(() => {
    let live = true;
    void drawRequest<Wallet>({ action: 'status' })
      .then((w) => {
        if (live) setState(w);
      })
      .catch(() => {
        if (live) setError(true);
      });
    return () => {
      live = false;
    };
  }, [key]);
  return (
    <section className="panel draw-collection">
      <div>
        <h2>{tr('My rare squishies')}</h2>
        {state ? (
          <p>
            {tr('{0} of {1} collected', state.collection.length, rares.length)}{' '}
            ·{' '}
            {state.free
              ? tr('1 free draw')
              : state.credits +
                (state.credits === 1
                  ? ' ' + tr('draw left')
                  : ' ' + tr('draws left'))}
          </p>
        ) : error ? (
          <button
            type="button"
            onClick={() => {
              setError(false);
              reload(key + 1);
            }}
          >
            {tr('Retry collection')}
          </button>
        ) : (
          <p>{tr('Loading collection…')}</p>
        )}
      </div>
      {state && (
        <div className="my-rares">
          {ranked
            .filter((t) => state.collection.includes(t.id))
            .map((t) => (
              <a
                key={t.id}
                href={pageUrl('/#toy=' + t.id)}
                aria-label={tr('Play') + ' ' + tr(t.name)}
                style={{ background: t.tile }}
              >
                <img src={'/toys/' + t.id + '-sm.webp'} alt="" />
                {tr(t.name)}
                <small>
                  #{rankOf(t)} · {tr(t.tier)}
                </small>
              </a>
            ))}
        </div>
      )}
      <a href={pageUrl('/#rarity')}>{tr('Rarity guide')}</a>
      <a href={pageUrl('/#draw')} className="primary">
        {state && !state.free && !state.credits
          ? tr('View draw packs')
          : tr('Rare draw')}
      </a>
    </section>
  );
}
export function Profile({
  user,
  saved,
  tab,
}: {
  user: Member;
  saved: string[];
  tab: 'saved' | 'profile' | 'security';
}) {
  const [error, showError] = useState('');
  const [message, notify] = useState('');
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const [busy, setBusy] = useState(false);
  const [image, choose] = useState(user.image || '/toys/dumpling-sm.webp');
  async function update(data: FormData) {
    setBusy(true);
    showError('');
    notify('');
    try {
      if (tab === 'profile') {
        const result = await authClient.updateUser({
          name: String(data.get('name')).trim(),
          image,
        });
        if (result.error) throw Error(result.error.message);
        location.assign(pageUrl('/dashboard'));
      } else {
        const result = await authClient.changePassword({
          currentPassword: String(data.get('current')),
          newPassword: String(data.get('password')),
          revokeOtherSessions: true,
        });
        if (result.error) throw Error(result.error.message);
        notify(tr('Password updated. Other devices have been logged out.'));
      }
    } catch (e) {
      showError(e instanceof Error ? tr(e.message) : tr('Please try again.'));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Frame>
      <div className="account-banner panel">
        <img src={user.image || '/toys/dumpling-sm.webp'} alt="" />
        <div>
          <h1>
            {tr('Hi,')} {user.name}!
          </h1>
          <p>{user.email}</p>
        </div>
        <div className="account-actions">
          {user.role === 'admin' && (
            <a className="primary" href={pageUrl('/admin')}>
              {tr('Admin')}
            </a>
          )}
          <a href={pageUrl('/#advent=')} className="soft">
            {tr('My Advent')}
          </a>
          <button
            type="button"
            className="soft"
            onClick={async () => {
              const r = await authClient.signOut();
              if (r.error) showError(r.error.message || tr('Try again'));
              else location.replace(pageUrl('/'));
            }}
          >
            {tr('Log out')}
          </button>
        </div>
      </div>
      <PassAccount />
      <div className="pills">
        <a
          href={pageUrl('/dashboard')}
          aria-current={tab === 'saved' ? 'page' : undefined}
        >
          {tr('Favorites')}
        </a>
        <a
          href={pageUrl('/settings/profile')}
          aria-current={tab === 'profile' ? 'page' : undefined}
        >
          {tr('Profile')}
        </a>
        <a
          href={pageUrl('/settings/security')}
          aria-current={tab === 'security' ? 'page' : undefined}
        >
          {tr('Security')}
        </a>
      </div>
      {error && <p role="alert">{error}</p>}
      {tab === 'saved' ? (
        <>
          <FeedbackList userId={user.id} />
          <StudioShelf />
          <Collection />
          <Shelf initial={saved} onlySaved />
        </>
      ) : (
        <form
          method="post"
          className="panel profile-form"
          onSubmit={(e) => {
            e.preventDefault();
            void update(new FormData(e.currentTarget));
            if (tab === 'security') e.currentTarget.reset();
          }}
        >
          {tab === 'profile' ? (
            <>
              <h2>{tr('Edit profile')}</h2>
              <label>
                {tr('Display name')}
                <input
                  name="name"
                  defaultValue={user.name}
                  required
                  maxLength={40}
                  pattern=".*\S.*"
                />
              </label>
              <p>{tr('Choose an avatar')}</p>
              <div className="avatars">
                {toys.map((t) => {
                  const src = '/toys/' + t.id + '-sm.webp';
                  return (
                    <button
                      type="button"
                      aria-label={tr(t.name)}
                      key={t.id}
                      style={{ background: t.tile }}
                      aria-pressed={image === src}
                      onClick={() => choose(src)}
                    >
                      <img alt="" src={src} />
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <>
              <h2>{tr('Change password')}</h2>
              <label>
                {tr('Current password')}
                <input
                  name="current"
                  type="password"
                  autoComplete="current-password"
                  required
                />
              </label>
              <label>
                {tr('New password')}
                <input
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  maxLength={128}
                />
              </label>
              <p>
                {tr('Changing your password signs you out on other devices.')}
              </p>
            </>
          )}
          {message && <output>{message}</output>}
          <button type="submit" disabled={!ready || busy} className="primary">
            {tr('Save changes')}
          </button>
        </form>
      )}
    </Frame>
  );
}
