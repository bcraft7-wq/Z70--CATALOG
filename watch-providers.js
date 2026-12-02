
const TMDB_API = 'https://api.themoviedb.org/3';

const DEFAULT_REGION = 'US';

const SUPPORTED_TYPES = {
  mv: 'movie',
  tv: 'tv'
};

export async function getWatchProviders(id, region = DEFAULT_REGION) {
  const key = process.env.TMDB_API_KEY;

  if (!key) {
    throw Object.assign(
      new Error('TMDB_API_KEY غير مضبوط'),
      { status: 503 }
    );
  }

  const match = /^(mv|tv)(\d+)$/.exec(String(id || ''));

  if (!match) {
    throw Object.assign(
      new Error('معرّف الفيلم أو المسلسل غير صالح'),
      { status: 400 }
    );
  }

  const [, prefix, tmdbId] = match;
  const kind = SUPPORTED_TYPES[prefix];

  const country = String(region || DEFAULT_REGION)
    .trim()
    .toUpperCase();

  if (!/^[A-Z]{2}$/.test(country)) {
    throw Object.assign(
      new Error('رمز الدولة غير صالح'),
      { status: 400 }
    );
  }

  const url = new URL(
    `${TMDB_API}/${kind}/${tmdbId}/watch/providers`
  );

  const headers = {
    Accept: 'application/json'
  };

  if (key.length > 50) {
    headers.Authorization = `Bearer ${key}`;
  } else {
    url.searchParams.set('api_key', key);
  }

  const response = await fetch(url, { headers });

  if (!response.ok) {
    throw new Error(`TMDB ${response.status}`);
  }

  const data = await response.json();
  return formatProviders(data, country);
}

function formatProviders(data, region) {
  const result = data.results?.[region];

  if (!result) {
    return {
      region,
      available: false,
      link: null,
      services: {
        streaming: [],
        free: [],
        rent: [],
        buy: []
      }
    };
  }

  const clean = (items = []) =>
    items.map(item => ({
      id: item.provider_id,
      name: item.provider_name,
      logo: item.logo_path
        ? `https://image.tmdb.org/t/p/w92${item.logo_path}`
        : null
    }));

  return {
    region,
    available: true,
    link: result.link || null,
    services: {
      streaming: clean(result.flatrate),
      free: clean(result.free),
      rent: clean(result.rent),
      buy: clean(result.buy)
    }
  };
      }
