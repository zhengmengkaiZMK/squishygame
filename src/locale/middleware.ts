import { loadCopy } from '@/squishy/language';
import { paraglideMiddleware } from '@/locale/paraglide/server';

export function localeMiddleware(
  request: Request,
  resolve: () => Response | Promise<Response>
) {
  return paraglideMiddleware(request, async ({ locale }) => {
    await loadCopy(locale);
    return resolve();
  });
}
