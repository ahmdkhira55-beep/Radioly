import { AppLanguage } from '../i18n/translations';

const LOCALHOST_HOSTS = new Set(['localhost', '127.0.0.1']);

function buildCandidateUrls(path: string): string[] {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const configuredBase = (import.meta.env.VITE_API_BASE_URL as string | undefined)
    ?.trim()
    .replace(/\/+$/, '');

  const candidates: string[] = [];
  if (configuredBase) {
    candidates.push(`${configuredBase}${normalizedPath}`);
  }
  candidates.push(normalizedPath);

  // If opened via a static IDE preview (e.g., Android Studio at localhost:63342)
  // or Vite preview/dev port other than 3000, also try the local Express backend on :3000.
  if (typeof window !== 'undefined') {
    const { hostname, port } = window.location;
    if (LOCALHOST_HOSTS.has(hostname) && port !== '3000') {
      const localBackendUrl = `http://${hostname}:3000${normalizedPath}`;
      if (!candidates.includes(localBackendUrl)) {
        candidates.push(localBackendUrl);
      }
    }
  }

  return candidates;
}

export async function postApiJson(
  path: string,
  body: unknown,
  language: AppLanguage
): Promise<Response> {
  const urls = buildCandidateUrls(path);
  let lastResponse: Response | null = null;
  let lastNetworkError: unknown = null;

  for (let i = 0; i < urls.length; i++) {
    const url = urls[i];
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      // If a static preview server (e.g. localhost:63342) returned 404, try next candidate
      if (response.status === 404 && i < urls.length - 1) {
        lastResponse = response;
        continue;
      }

      return response;
    } catch (err) {
      lastNetworkError = err;
    }
  }

  if (lastResponse && lastResponse.status === 404) {
    throw new Error(
      language === 'ar'
        ? 'لم يتم العثور على خادم الواجهة الخلفية (/api). شغّل "npm run dev" في مجلد المشروع ثم افتح http://localhost:3000 بدلاً من منفذ المعاينة الثابت.'
        : 'Backend API server (/api) was not found. Start the server with "npm run dev" and open http://localhost:3000 instead of a static preview server.'
    );
  }

  if (lastNetworkError) {
    throw new Error(
      language === 'ar'
        ? 'تعذر الاتصال بخادم RadioGuide المحلي. تأكد من تشغيل "npm run dev" على المنفذ 3000.'
        : 'Unable to reach the RadioGuide backend server. Make sure "npm run dev" is running on port 3000.'
    );
  }

  throw new Error(
    language === 'ar'
      ? 'تعذر الوصول إلى نقطة النهاية البرمجية.'
      : 'Unable to reach the backend API endpoint.'
  );
}
