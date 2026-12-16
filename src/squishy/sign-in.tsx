import { tr, pageUrl } from '@/squishy/language';
import { useEffect, useState } from 'react';
import { IconBrandGoogle } from '@tabler/icons-react';
import { authClient } from '@/auth/client';
import { Frame } from './frame';

export function SignIn({
  mode,
  google,
  local,
  shop = false,
  draw = false,
  studio = false,
  feedback = false,
  token,
  error,
}: {
  mode: 'login' | 'register' | 'forgot-password' | 'reset-password';
  google: boolean;
  local: boolean;
  shop?: boolean;
  draw?: boolean;
  studio?: boolean;
  feedback?: boolean;
  token?: string;
  error?: string;
}) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [problem, setProblem] = useState(
    error ? tr('This link is invalid or has expired. Please try again.') : ''
  );
  const destination = pageUrl(
    studio
      ? '/create#make'
      : feedback
        ? '/dashboard#send-feedback'
        : draw
          ? '/#draw'
          : shop
            ? '/shop'
            : '/dashboard'
  );
  const register = mode === 'register',
    forgot = mode === 'forgot-password',
    reset = mode === 'reset-password',
    login = mode === 'login';
  const title = login
    ? tr('Welcome back!')
    : register
      ? tr('Join Squishy')
      : forgot
        ? tr('Forgot password?')
        : tr('New password');
  async function submit(form: FormData) {
    const email = String(form.get('email') || '').trim(),
      password = String(form.get('password') || '');
    setBusy(true);
    setProblem('');
    setNotice('');
    try {
      if (forgot) {
        const result = await authClient.requestPasswordReset({
          email,
          redirectTo: pageUrl('/auth/reset-password'),
        });
        if (result.error) throw Error(result.error.message);
        setNotice(
          tr('If this email has an account, check your inbox for a reset link.')
        );
        return;
      }
      if (reset) {
        if (!token)
          throw Error(tr('Please open the link in your reset email.'));
        const result = await authClient.resetPassword({
          newPassword: password,
          token,
        });
        if (result.error) throw Error(result.error.message);
        location.replace(pageUrl('/auth/login'));
        return;
      }
      const data = {
        email,
        password,
        callbackURL:
          studio || draw || feedback
            ? location.origin + destination
            : destination,
      };
      if (register) {
        const result = await authClient.signUp.email({
          ...data,
          name: String(form.get('name')).trim(),
        });
        if (result.error) throw Error(result.error.message);
        if (!result.data.token) {
          setNotice(
            tr('Check your inbox to verify your email, then come back to play.')
          );
          return;
        }
      } else {
        const result = await authClient.signIn.email(data);
        if (result.error)
          throw Error(
            result.error.code === 'EMAIL_NOT_VERIFIED'
              ? tr('Check your inbox for a verification link.')
              : result.error.message
          );
      }
      location.replace(destination);
    } catch (e) {
      setProblem(
        e instanceof Error && e.message
          ? tr(e.message)
          : tr('Please try again.')
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <Frame>
      <div className="member-card panel">
        <img
          alt=""
          src={register ? '/toys/bunny-sm.webp' : '/toys/dumpling-sm.webp'}
        />
        <h1>{title}</h1>
        {register && <p>{tr('Keep your favorite squishies in one place.')}</p>}
        <form
          method="post"
          onSubmit={(e) => {
            e.preventDefault();
            void submit(new FormData(e.currentTarget));
          }}
        >
          {register && (
            <label>
              {tr('Display name')}
              <input
                name="name"
                required
                maxLength={40}
                pattern=".*\S.*"
                autoComplete="nickname"
                placeholder={tr('Your name')}
              />
            </label>
          )}
          {!reset && (
            <label>
              {tr('Email')}
              <input
                name="email"
                required
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
              />
            </label>
          )}
          {!forgot && (
            <label>
              {tr('Password')}
              <input
                name="password"
                type="password"
                required
                minLength={8}
                maxLength={128}
                autoComplete={login ? 'current-password' : 'new-password'}
                placeholder={tr('At least 8 characters')}
              />
            </label>
          )}
          {login && !local && (
            <a href={pageUrl('/auth/forgot-password')}>
              {tr('Forgot password?')}
            </a>
          )}
          {notice && <output>{notice}</output>}
          {problem && <p role="alert">{problem}</p>}
          <button type="submit" className="primary" disabled={!ready || busy}>
            {busy
              ? tr('Please wait…')
              : register
                ? tr('Create account')
                : login
                  ? tr('Log in')
                  : forgot
                    ? tr('Send reset link')
                    : tr('Save password')}
          </button>
        </form>
        {(login || register) && google && (
          <button
            type="button"
            className="soft"
            onClick={() =>
              authClient.signIn.social({
                provider: 'google',
                callbackURL:
                  studio || draw || feedback
                    ? location.origin + destination
                    : destination,
              })
            }
          >
            <IconBrandGoogle /> {tr('Continue with Google')}
          </button>
        )}
        <p>
          {login
            ? tr('New here?') + ' '
            : register
              ? tr('Already a member?') + ' '
              : ''}
          <a
            href={pageUrl(
              '/auth/' +
                (login ? 'register' : 'login') +
                (studio
                  ? '?next=studio'
                  : feedback
                    ? '?next=feedback'
                    : draw
                      ? '?next=draw'
                      : shop
                        ? '?next=shop'
                        : '')
            )}
          >
            {login ? tr('Create account') : tr('Log in')}
          </a>
        </p>
      </div>
    </Frame>
  );
}
