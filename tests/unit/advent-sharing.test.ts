import { expect, it } from 'vitest';
import { normalizeCode, formatCode } from '@/squishy/calendar-code';
import { invitations } from '@/squishy/share-links';

it('round trips leading zeros, mixed case and common typing errors', () => {
  const code = '0011ABCD0123';
  expect(formatCode(code)).toBe('0011 ABCD 0123');
  expect(normalizeCode('o0il-abcd 0123')).toBe(code);
  expect(normalizeCode(formatCode(code))).toBe(code);
});
it('encodes the full invitation for Apple and other SMS clients', () => {
  const code = '0FED9876ABCD';
  const ios = invitations('https://example.test', code, true);
  const android = invitations('https://example.test', code, false);
  expect(ios.sms).toBe('sms:&body=' + encodeURIComponent(ios.message));
  expect(android.sms).toBe('sms:?body=' + encodeURIComponent(ios.message));
  expect(ios.codeMessage).toContain('0FED 9876 ABCD');
  expect(ios.codeMessage).not.toContain('example.test');
  expect(new URL(ios.facebook).searchParams.get('u')).toBe(ios.url);
  expect(new URL(ios.x).searchParams.get('url')).toBe(ios.url);
  for (const link of [ios.whatsapp, ios.threads])
    expect(new URL(link).searchParams.get('text')).toBe(ios.message);
});
