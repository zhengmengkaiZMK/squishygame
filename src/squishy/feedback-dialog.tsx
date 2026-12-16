import {
  IconMessageCircleHeart,
  IconCircleCheck,
  IconSend,
  IconX,
} from '@tabler/icons-react';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { feedbackLimit, submitFeedback } from '@/api/feedback';
import { tr, pageUrl } from './language';

const draftKey = 'squishy-feedback-draft';

export default function FeedbackDialog({
  member,
  resume,
  close,
}: {
  member: boolean;
  resume: boolean;
  close: () => void;
}) {
  const client = useQueryClient();
  const dialog = useRef<HTMLDialogElement>(null);
  const [id] = useState(() => crypto.randomUUID());
  const [text, setText] = useState(() => {
    if (!resume) return '';
    try {
      return sessionStorage.getItem(draftKey) ?? '';
    } catch {
      return '';
    }
  });
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    dialog.current?.showModal();
    if (resume) {
      try {
        sessionStorage.removeItem(draftKey);
      } catch {
        /* Storage is optional. */
      }
      history.replaceState(
        history.state,
        '',
        location.pathname + location.search
      );
    }
  }, [resume]);
  function login(register: boolean) {
    try {
      sessionStorage.setItem(draftKey, text);
    } catch {
      if (text) {
        setError(
          tr(
            'Copy your message before logging in. This browser cannot keep a draft.'
          )
        );
        return;
      }
    }
    location.assign(
      pageUrl('/auth/' + (register ? 'register' : 'login') + '?next=feedback')
    );
  }
  async function send() {
    if (busy || !text.trim()) return;
    if (!member) {
      login(false);
      return;
    }
    setError('');
    setBusy(true);
    try {
      const result = await submitFeedback({ data: { id, message: text } });
      if (result === false)
        setError(tr('Too many messages. Please try again in 10 minutes.'));
      else if (result === true) {
        setSent(true);
        void client.invalidateQueries({ queryKey: ['feedback'] });
      } else throw Error();
    } catch {
      setError(tr('Could not send your feedback. Please try again.'));
    } finally {
      setBusy(false);
    }
  }
  return (
    <dialog
      ref={dialog}
      className="feedback-dialog"
      aria-labelledby="feedback-title"
      data-clarity-mask="true"
      onCancel={(e) => {
        if (busy) e.preventDefault();
      }}
      onClose={close}
    >
      <button
        type="button"
        className="close circle"
        aria-label={tr('Close')}
        disabled={busy}
        onClick={() => dialog.current?.close()}
      >
        <IconX />
      </button>
      <div className="feedback-art">
        {sent ? <IconCircleCheck /> : <IconMessageCircleHeart />}
      </div>
      <h2 id="feedback-title">
        {sent ? tr('Feedback sent!') : tr('Feedback')}
      </h2>
      {sent ? (
        <div data-testid="feedback-sent" aria-live="polite">
          <p>
            {tr('You can read our reply in My feedback on your dashboard.')}
          </p>
          <a
            className="primary"
            href={pageUrl('/dashboard#feedback')}
            onClick={() => dialog.current?.close()}
          >
            {tr('My feedback')}
          </a>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void send();
          }}
        >
          <p>
            {member
              ? tr('You can read our reply in My feedback on your dashboard.')
              : tr(
                  'Write your message now. Log in to send it and see our reply in your account.'
                )}
          </p>
          <label>
            <span>
              {tr('Your message')}{' '}
              <small>
                {text.length} / {feedbackLimit}
              </small>
            </span>
            <textarea
              name="feedback"
              rows={5}
              required
              maxLength={feedbackLimit}
              value={text}
              disabled={busy}
              placeholder={tr(
                'What happened, or what would you like us to add?'
              )}
              onChange={(e) => setText(e.currentTarget.value)}
            />
          </label>
          {error && <div role="alert">{error}</div>}
          <button
            type="submit"
            className="primary"
            data-testid="feedback-submit"
            disabled={busy || !text.trim()}
          >
            <IconSend />
            {busy
              ? tr('Please wait…')
              : member
                ? tr('Send feedback')
                : tr('Log in to send')}
          </button>
          {!member && (
            <button
              type="button"
              className="feedback-register"
              data-testid="feedback-register"
              onClick={() => login(true)}
            >
              {tr('Create account')}
            </button>
          )}
        </form>
      )}
    </dialog>
  );
}
