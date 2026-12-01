import { createHash } from 'node:crypto';

const BOT_PATTERN =
  /bot|crawler|spider|slurp|mediapartners|facebookexternalhit|facebot|linkedinbot|twitterbot|slackbot|discordbot|telegrambot|whatsapp|pinterest|bingpreview|google-inspectiontool|lighthouse|pagespeed|headlesschrome|phantomjs|puppeteer|playwright|selenium|curl\/|wget\/|python-requests|axios\/|node-fetch|go-http-client|uptimerobot|pingdom|datadog|vercel-screenshot|prerender|zalo/i;

const decodeHeader = (val) => {
  if (!val) return null;
  try {
    return decodeURIComponent(Array.isArray(val) ? val[0] : val).trim() || null;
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

export default function handler(req, res) {
  const h = req.headers || {};
  const ua = String(h['user-agent'] || '');
  const isBot = !ua || BOT_PATTERN.test(ua);

  const rawIp = String(h['x-vercel-forwarded-for'] || h['x-forwarded-for'] || '')
    .split(',')[0]
    .trim();

  const { browser, os } = parseBrowserAndOs(ua);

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

  const countryCode =
    String(h['x-vercel-ip-country'] || '').trim().toUpperCase() || null;
  const countryName = getCountryName(countryCode);
  const region = decodeHeader(h['x-vercel-ip-country-region']);
  const city = decodeHeader(h['x-vercel-ip-city']);
  const timezone = decodeHeader(h['x-vercel-ip-timezone']);
  const latRaw = h['x-vercel-ip-latitude'];
  const lonRaw = h['x-vercel-ip-longitude'];
  const latitude = latRaw && Number.isFinite(Number(latRaw)) ? Number(latRaw) : null;
  const longitude = lonRaw && Number.isFinite(Number(lonRaw)) ? Number(lonRaw) : null;

  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
  return res.status(200).json({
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
  });
}