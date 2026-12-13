import { tr, pageUrl } from '@/squishy/language';
import { formatCode } from './calendar-code';

export function invitations(origin: string, code: string, apple: boolean) {
  const url = origin + pageUrl('/code?c=') + encodeURIComponent(code);
  const text = tr(
    'Pick a door on my Squishy Advent and surprise me with a digital squishy! 🎁'
  );
  const message = text + ' ' + url;
  const host = new URL(origin).host.replaceAll('.', ' dot ');
  const codeMessage = tr(
    'My Squishy Advent code is {0}. Go to {1}, open Create Advent or My Advent and choose “Enter a code”.',
    formatCode(code),
    host
  );
  const encoded = encodeURIComponent(message);
  return {
    url,
    text,
    message,
    codeMessage,
    sms: 'sms:' + (apple ? '&' : '?') + 'body=' + encoded,
    whatsapp: 'https://wa.me/?text=' + encoded,
    x:
      'https://twitter.com/intent/tweet?text=' +
      encodeURIComponent(text) +
      '&url=' +
      encodeURIComponent(url),
    facebook:
      'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url),
    threads: 'https://www.threads.com/intent/post?text=' + encoded,
  };
}
