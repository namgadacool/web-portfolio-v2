import { createHash } from 'node:crypto';

const BOT_PATTERN =
  /bot|crawler|spider|slurp|mediapartners|facebookexternalhit|facebot|linkedinbot|twitterbot|slackbot|discordbot|telegrambot|whatsapp|pinterest|bingpreview|google-inspectiontool|lighthouse|pagespeed|headlesschrome|phantomjs|puppeteer|playwright|selenium|curl\/|wget\/|python-requests|axios\/|node-fetch|go-http-client|uptimerobot|pingdom|datadog|vercel-screenshot|prerender|zalo/i;

const decodeHeader = (val) => {
  if (!val) return null;
  try {
    return decodeURIComponent(val).trim() || null;
  } catch {
    return String(val).trim() || null;
  }
};

const getCountryName = (code) => {
  if (!code || code.length !== 2) return null;
  try {
    const dn = new Intl.DisplayNames(['en'], { type: 'region' });
    return dn.of(code.toUpperCase()) || code.toUpperCase();
  } catch {
    return code.toUpperCase();
  }
};

const parseBrowserAndOs = (ua = '') => {
  let browser = 'Other';
  if (/Edg\//i.test(ua)) browser = 'Edge';
  else if (/OPR\/|Opera/i.test(ua)) browser = 'Opera';
  else if (/FBAN|FBAV/i.test(ua)) browser = 'Facebook In-App';
  else if (/Zalo/i.test(ua)) browser = 'Zalo In-App';
  else if (/LinkedInApp/i.test(ua)) browser = 'LinkedIn In-App';
  else if (/Chrome|CriOS/i.test(ua)) browser = 'Chrome';
  else if (/Firefox|FxiOS/i.test(ua)) browser = 'Firefox';
  else if (/Safari/i.test(ua)) browser = 'Safari';

  let os = 'Other';
  if (/iPhone|iPad|iPod/i.test(ua)) os = 'iOS';
  else if (/Android/i.test(ua)) os = 'Android';
  else if (/Mac OS X|Macintosh/i.test(ua)) os = 'macOS';
  else if (/Windows/i.test(ua)) os = 'Windows';
  else if (/Linux/i.test(ua)) os = 'Linux';

  return { browser, os };
};

export function GET(request) {
  const h = request.headers;
  const ua = h.get('user-agent') || '';
  const isBot = !ua || BOT_PATTERN.test(ua);

  const rawIp =
    (h.get('x-vercel-forwarded-for') || h.get('x-forwarded-for') || '')
      .split(',')[0]
      .trim();

  const { browser, os } = parseBrowserAndOs(ua);

  // Privacy-safe salted SHA-256 hash (raw IP is NEVER stored or returned)
  let visitorHash = null;
  if (rawIp) {
    const salt =
      process.env.ANALYTICS_HASH_SALT ||
      process.env.VITE_SUPABASE_URL ||
      'lhn-portfolio-salt-v3';
    visitorHash = createHash('sha256')
      .update(`${salt}|${rawIp}|${browser}|${os}`)
      .digest('hex')
      .slice(0, 24);
  }

  const countryCode = (h.get('x-vercel-ip-country') || '').trim().toUpperCase() || null;
  const countryName = getCountryName(countryCode);
  const region = decodeHeader(h.get('x-vercel-ip-country-region'));
  const city = decodeHeader(h.get('x-vercel-ip-city'));
  const timezone = decodeHeader(h.get('x-vercel-ip-timezone'));
  const latRaw = h.get('x-vercel-ip-latitude');
  const lonRaw = h.get('x-vercel-ip-longitude');
  const latitude = latRaw && Number.isFinite(Number(latRaw)) ? Number(latRaw) : null;
  const longitude = lonRaw && Number.isFinite(Number(lonRaw)) ? Number(lonRaw) : null;

  return new Response(
    JSON.stringify({
      isBot,
      visitorHash,
      countryCode,
      countryName,
      region,
      city,
      timezone,
      latitude,
      longitude,
      browser,
      os,
      serverTime: new Date().toISOString(),
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
      },
    }
  );
}
