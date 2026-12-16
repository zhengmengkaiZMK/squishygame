import { IconMessages, IconSend } from '@tabler/icons-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import {
  adminFeedback,
  feedbackLimit,
  myFeedback,
  replyFeedback,
  type FeedbackItem,
} from '@/api/feedback';
import { tr, languageTag } from './language';

const date = (value: number) =>
  new Date(value).toLocaleString(languageTag(), {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
function ReplyForm({
  id,
  done,
}: {
  id: string;
  done: (saved: boolean) => void;
}) {
  const [open, show] = useState(false);
  const [text, write] = useState('');
  const [busy, wait] = useState(false);
  const [error, fail] = useState(false);
  if (!open)
    return (
      <button
        type="button"
        className="soft"
        data-testid="feedback-reply"
        onClick={() => show(true)}
      >
        {tr('Reply')}
      </button>
    );
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy || !text.trim()) return;
        fail(false);
        wait(true);
        try {
          const saved = await replyFeedback({ data: { id, message: text } });
          if (typeof saved !== 'boolean') throw Error();
          done(saved);
        } catch {
          fail(true);
          wait(false);
        }
      }}
    >
      <label>
        {tr('Reply to this user')}
        <textarea
          name="reply"
          rows={4}
          required
          maxLength={feedbackLimit}
          disabled={busy}
          value={text}
          onChange={(e) => write(e.currentTarget.value)}
        />
      </label>
      {error && (
        <div role="alert">
          {tr('Could not send the reply. Please try again.')}
        </div>
      )}
      <div className="feedback-controls">
        <button
          type="submit"
          className="primary"
          data-testid="feedback-send-reply"
          disabled={busy || !text.trim()}
        >
          <IconSend />
          {tr('Send reply')}
        </button>
        <button
          type="button"
          className="soft"
          disabled={busy}
          onClick={() => show(false)}
        >
          {tr('Cancel')}
        </button>
      </div>
    </form>
  );
}
const filters = ['all', 'pending', 'answered'] as const;
export function FeedbackList({
  admin = false,
  userId,
}: {
  admin?: boolean;
  userId?: string;
}) {
  const [filter, select] = useState<(typeof filters)[number]>('all');
  const [page, go] = useState(0);
  const [notice, notify] = useState('');
  const client = useQueryClient();
  const { data, isError, refetch } = useQuery({
    queryKey: ['feedback', admin ? 'admin' : 'mine', userId, filter, page],
    queryFn: async () => {
      const list = admin
        ? await adminFeedback({ data: { filter, page } })
        : await myFeedback({ data: { page } });
      if (!Array.isArray(list?.items)) throw Error();
      return list;
    },
    enabled: typeof window !== 'undefined',
    retry: 1,
  });
  const labels = {
    all: tr('All feedback'),
    pending: tr('Awaiting reply'),
    answered: tr('Replied'),
  };
  function done(saved: boolean) {
    notify(
      saved ? tr('Reply sent.') : tr('This message has already been handled.')
    );
    if (filter === 'pending' && data?.items.length === 1 && page > 0)
      go(page - 1);
    void client.invalidateQueries({ queryKey: ['feedback'] });
  }
  return (
    <section
      id="feedback"
      className={'feedback-list' + (admin ? '' : ' panel')}
      data-clarity-mask="true"
      aria-labelledby="feedback-heading"
    >
      <h2 id="feedback-heading">
        <IconMessages />
        {admin ? tr('User feedback') : tr('My feedback')}
      </h2>
      {admin && (
        <div className="feedback-controls">
          {filters.map((key) => (
            <button
              type="button"
              className="soft"
              key={key}
              aria-pressed={filter === key}
              data-testid={'feedback-' + key}
              onClick={() => {
                select(key);
                go(0);
                notify('');
              }}
            >
              {labels[key]}
            </button>
          ))}
        </div>
      )}
      {notice && <output>{notice}</output>}
      {isError ? (
        <button type="button" className="soft" onClick={() => void refetch()}>
          {tr('Try again')}
        </button>
      ) : !data ? (
        <p>{tr('Loading…')}</p>
      ) : (
        <>
          {!data.items.length && (
            <p>
              {admin
                ? tr('No messages here yet.')
                : tr(
                    'Use the feedback button at the top to send a question or suggestion.'
                  )}
            </p>
          )}
          {data.items.map((item: FeedbackItem) => (
            <article key={item.id} data-testid="feedback-item">
              <div className="feedback-meta">
                {admin && (
                  <strong>
                    {item.name} · {item.email}
                  </strong>
                )}
                <time dateTime={new Date(item.created_at).toISOString()}>
                  {date(item.created_at)}
                </time>
                <span data-answered={!!item.reply}>
                  {item.reply ? labels.answered : labels.pending}
                </span>
              </div>
              <p dir="auto">{item.message}</p>
              {item.reply && item.replied_at ? (
                <div className="feedback-answer" data-testid="feedback-answer">
                  <div className="feedback-meta">
                    <strong>{tr('Admin reply')}</strong>
                    <time dateTime={new Date(item.replied_at).toISOString()}>
                      {date(item.replied_at)}
                    </time>
                  </div>
                  <p dir="auto">{item.reply}</p>
                </div>
              ) : (
                admin && <ReplyForm id={item.id} done={done} />
              )}
            </article>
          ))}
          {(page > 0 || data.more) && (
            <div className="feedback-controls">
              <button
                type="button"
                className="soft"
                disabled={!page}
                onClick={() => go(page - 1)}
              >
                {tr('Previous')}
              </button>
              <button
                type="button"
                className="soft"
                disabled={!data.more}
                onClick={() => go(page + 1)}
              >
                {tr('Next')}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
