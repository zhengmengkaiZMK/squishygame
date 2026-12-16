import { tr, pageUrl } from '@/squishy/language';
import {
  IconBrandWhatsappFilled,
  IconBrandFacebookFilled,
  IconBrandThreads,
  IconBrandX,
  IconPhotoFilled,
  IconLink,
  IconShare3,
  IconMessageCircleFilled,
  IconCopy,
  IconDownload,
  IconArrowLeft,
  IconCheck,
} from '@tabler/icons-react';
import { useEffect, useState } from 'react';
import { formatCode } from './calendar-code';
import { invitations } from './share-links';

type Props = {
  id: string;
  code: string;
  name: string;
  filled: number[];
  doors: number;
  artwork?: string;
};
export function ShareAdvent({ id, code, name, filled, doors, artwork }: Props) {
  const apple =
    /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const invite = invitations(location.origin, code, apple, !!artwork);
  const [notice, tell] = useState('');
  const [manual, setManual] = useState('');
  const [loading, setLoading] = useState(false);
  const [pic, setPic] = useState<{ file: File; url: string }>();
  useEffect(
    () => () => {
      if (pic) URL.revokeObjectURL(pic.url);
    },
    [pic]
  );
  useEffect(() => {
    if (!notice || manual || pic) return;
    const timer = window.setTimeout(() => tell(''), 4500);
    return () => window.clearTimeout(timer);
  }, [notice, manual, pic]);
  async function copy(text: string, confirmation: string) {
    setManual('');
    try {
      await navigator.clipboard.writeText(text);
      tell(confirmation);
    } catch {
      setManual(text);
      tell(tr('Select and copy the invitation below.'));
    }
  }
  async function share() {
    setManual('');
    tell('');
    if (navigator.share) {
      try {
        await navigator.share({
          title: artwork ? tr('Squishy Studio') : tr('My Squishy Advent'),
          text: invite.text,
          url: invite.url,
        });
        return;
      } catch (e) {
        if (e instanceof Error && e.name === 'AbortError') return;
      }
    }
    await copy(
      invite.message,
      tr('Invitation copied. Paste it into any chat.')
    );
  }
  async function preview() {
    tell('');
    setManual('');
    setLoading(true);
    try {
      const { makeStory } = await import('./story-pic');
      const file = await makeStory(
        name,
        code,
        location.host,
        filled,
        doors,
        artwork
      );
      setPic({ file, url: URL.createObjectURL(file) });
    } catch {
      tell(tr('Could not make your Story pic. Please try again.'));
    } finally {
      setLoading(false);
    }
  }
  if (pic)
    return (
      <section className="story-pic" aria-label={tr('Story pic')}>
        <button
          type="button"
          onClick={() => {
            setPic(undefined);
            tell('');
          }}
        >
          <IconArrowLeft size={19} />
          {tr('Back to sharing')}
        </button>
        <img
          alt={
            tr('Story preview for') +
            ' ' +
            name +
            ' ' +
            (artwork ? tr('Code') : tr('with calendar code')) +
            ' ' +
            formatCode(code)
          }
          src={pic.url}
        />
        <div>
          <a href={pic.url} download={pic.file.name} className="primary">
            <IconDownload />
            {tr('Save PNG')}
          </a>
          {navigator.canShare?.({ files: [pic.file] }) && (
            <button
              type="button"
              className="soft"
              onClick={async () => {
                try {
                  await navigator.share({ files: [pic.file] });
                } catch (e) {
                  if (!(e instanceof Error && e.name === 'AbortError'))
                    tell(
                      tr('Save the picture and share it from your gallery.')
                    );
                }
              }}
            >
              <IconShare3 />
              {tr('Share pic')}
            </button>
          )}
        </div>
        <small aria-live="polite">
          {notice ||
            tr(
              'Save this picture for Stories, or press and hold it on your phone.'
            )}
        </small>
      </section>
    );
  return (
    <section className="share-panel" aria-label={tr('Invite friends')}>
      <h3>{tr('Invite friends')}</h3>
      <p>
        {artwork
          ? tr(
              'Anyone with this code can play for free. Your photo stays private.'
            )
          : tr('Share your calendar so friends can fill a door.')}
      </p>
      <div className="share-tools">
        <button
          type="button"
          data-testid="share"
          aria-label={tr('Copy link')}
          onClick={() =>
            copy(
              artwork
                ? invite.url
                : location.origin + pageUrl('/#advent=') + id,
              tr('Link copied!')
            )
          }
        >
          {notice === tr('Link copied!') ? <IconCheck /> : <IconLink />}
          {notice === tr('Link copied!') ? tr('Copied!') : tr('Copy link')}
        </button>
        <a
          href={invite.sms}
          onClick={() =>
            tell(
              tr(
                'If Messages doesn’t open, copy the link and paste it into a text.'
              )
            )
          }
        >
          <IconMessageCircleFilled />
          {tr('Messages')}
        </a>
        <button type="button" onClick={share} aria-label={tr('Share')}>
          {notice === tr('Invitation copied. Paste it into any chat.') ? (
            <IconCheck />
          ) : (
            <IconShare3 />
          )}
          {notice === tr('Invitation copied. Paste it into any chat.')
            ? tr('Copied!')
            : tr('Share')}
        </button>
        <button type="button" onClick={preview} disabled={loading}>
          <IconPhotoFilled />
          {loading ? tr('Creating…') : tr('Story pic')}
        </button>
      </div>
      <div className="share-social">
        <a href={invite.whatsapp} target="_blank" rel="noopener noreferrer">
          <IconBrandWhatsappFilled />
          WhatsApp
        </a>
        <a href={invite.x} target="_blank" rel="noopener noreferrer">
          <IconBrandX />X
        </a>
        <a href={invite.facebook} target="_blank" rel="noopener noreferrer">
          <IconBrandFacebookFilled />
          Facebook
        </a>
        <a href={invite.threads} target="_blank" rel="noopener noreferrer">
          <IconBrandThreads />
          Threads
        </a>
      </div>
      <div className="share-code">
        <h4>{tr('Can’t send a link?')}</h4>
        <p>
          {tr(
            'On Snapchat, TikTok or Instagram, send this code instead. Friends enter it at'
          )}{' '}
          <a href={pageUrl(artwork ? '/create' : '/code')}>
            {location.host}
            {pageUrl(artwork ? '/create' : '/code')}
          </a>
          .
        </p>
        <button
          type="button"
          className="copy-code"
          aria-label={artwork ? tr('Code') : tr('Copy calendar code')}
          onClick={() => copy(formatCode(code), tr('Code copied!'))}
        >
          <code data-testid="calendar-code">{formatCode(code)}</code>
          {notice === tr('Code copied!') ? <IconCheck /> : <IconCopy />}
        </button>
        <button
          type="button"
          className="primary"
          aria-label={tr('Copy message')}
          onClick={() => copy(invite.codeMessage, tr('Message copied!'))}
        >
          {notice === tr('Message copied!') ? <IconCheck /> : <IconCopy />}
          {notice === tr('Message copied!')
            ? tr('Message copied!')
            : tr('Copy message')}
        </button>
      </div>
      <div className="share-status" aria-live="polite">
        {notice}
      </div>
      {manual && (
        <textarea
          aria-label={tr('Invitation to copy')}
          readOnly
          value={manual}
          onFocus={(e) => e.currentTarget.select()}
        />
      )}
    </section>
  );
}
